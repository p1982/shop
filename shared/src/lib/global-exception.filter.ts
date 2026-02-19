import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
  Optional,
  Inject,
} from '@nestjs/common';
import { Response } from 'express';
import { ERROR_MESSAGES, getErrorByMessage } from './errors';
import { getLanguageFromRequest } from './i18n/i18n-helper';
import { config } from './config';

/**
 * Interface for i18n service (optional dependency)
 * Allows the filter to work even if nestjs-i18n is not installed
 */
interface I18nServiceInterface {
  translate(key: string, lang?: string, args?: Record<string, unknown>): Promise<string>;
  translateError(errorCode: string, lang?: string): Promise<string>;
}

/**
 * Global exception filter for handling all unhandled exceptions across the application
 *
 * This filter catches all exceptions and converts them to standardized HTTP responses
 * with proper status codes, messages, and error details. It handles:
 * - HttpException instances (NestJS built-in exceptions)
 * - Error instances (generic JavaScript errors)
 * - RpcException objects (from microservices)
 * - Unknown object types
 *
 * The filter ensures consistent error response format across all endpoints:
 * {
 *   statusCode: number,
 *   message: string,
 *   error: string,
 *   timestamp: string,
 *   path: string,
 *   method: string,
 *   stack?: string (only in development)
 * }
 *
 * Error logging is handled by LoggingMiddleware for HTTP requests.
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('GlobalExceptionFilter');

  constructor(
    @Optional() @Inject('I18nService') private readonly i18nService?: I18nServiceInterface,
  ) {}

  /**
   * Main exception handling method
   *
   * @param exception - The exception that was thrown
   * @param host - Arguments host containing request/response context
   */
  async catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    // Extract language from request
    const lang = getLanguageFromRequest(request.headers, request.query);

    // Check if it's a properly formatted RpcException to avoid verbose logging
    const isRpcException =
      typeof exception === 'object' &&
      exception !== null &&
      'status' in exception &&
      'message' in exception &&
      'error' in exception;

    // Log the full exception only for unexpected errors
    // RpcException objects are already properly formatted and will be logged with context below
    // Don't log ServiceUnavailableException (503) here - it's already logged in ResilientMicroserviceClient
    if (!isRpcException && !(exception instanceof HttpException && exception.getStatus() === 503)) {
      this.logger.error(
        'Exception caught:',
        JSON.stringify(exception, null, 2),
      );
    }

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let error = 'Internal Server Error';
    let details: unknown = undefined;

    // Handle NestJS HttpException instances
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const responseObj = exceptionResponse as Record<string, unknown>;
        const rawMessage =
          (responseObj['message'] as string | undefined) || exception.message;
        
        // Try to localize the message
        if (this.i18nService) {
          try {
            const errorInfo = getErrorByMessage(rawMessage);
            if (errorInfo) {
              const errorKey = Object.keys(ERROR_MESSAGES).find(
                (key) => ERROR_MESSAGES[key as keyof typeof ERROR_MESSAGES].message === errorInfo.message
              );
              if (errorKey) {
                try {
                  message = await this.i18nService.translate(`errors.${errorKey}`, lang);
                } catch {
                  message = rawMessage;
                }
              } else {
                message = rawMessage;
              }
            } else {
              message = rawMessage;
            }
          } catch {
            message = rawMessage;
          }
        } else {
          message = rawMessage;
        }
        
        error = (responseObj['error'] as string | undefined) || exception.name;
        details = responseObj['details'];
      } else {
        message = exception.message;
        error = exception.name;
      }
    }
    // Handle generic Error instances
    else if (exception instanceof Error) {
      // Try to get specific error info from message content
      const errorInfo = getErrorByMessage(exception.message);

      if (errorInfo) {
        status = errorInfo.status;
        // Try to localize the error message
        if (this.i18nService) {
          const errorKey = Object.keys(ERROR_MESSAGES).find(
            (key) => ERROR_MESSAGES[key as keyof typeof ERROR_MESSAGES].message === errorInfo.message
          );
          if (errorKey) {
            try {
              message = await this.i18nService.translate(`errors.${errorKey}`, lang);
            } catch {
              message = errorInfo.message;
            }
          } else {
            message = errorInfo.message;
          }
        } else {
          message = errorInfo.message;
        }
        error = errorInfo.error;
      } else {
        // Default to internal server error for unknown errors
        status = ERROR_MESSAGES.INTERNAL_SERVER_ERROR.status;
        if (this.i18nService) {
            try {
              message = await this.i18nService.translate('errors.INTERNAL_SERVER_ERROR', lang);
            } catch {
              message = ERROR_MESSAGES.INTERNAL_SERVER_ERROR.message;
            }
        } else {
          message = ERROR_MESSAGES.INTERNAL_SERVER_ERROR.message;
        }
        error = ERROR_MESSAGES.INTERNAL_SERVER_ERROR.error;
      }
    }
    // Handle RpcException objects from microservices
    else if (typeof exception === 'object' && exception !== null) {
      const errorObj = exception as Record<string, unknown>;

      // Check if it's a properly formatted RpcException
      const rpcStatus = errorObj['status'];
      const rpcMessage = errorObj['message'];
      const rpcError = errorObj['error'];

      if (rpcStatus && rpcMessage && rpcError) {
        status = rpcStatus as HttpStatus;
        // Try to localize RPC message
        const rpcLang = (errorObj['lang'] as string | undefined) || lang;
        if (this.i18nService) {
          const errorInfo = getErrorByMessage(rpcMessage as string);
          if (errorInfo) {
            const errorKey = Object.keys(ERROR_MESSAGES).find(
              (key) => ERROR_MESSAGES[key as keyof typeof ERROR_MESSAGES].message === errorInfo.message
            );
            if (errorKey) {
              try {
                message = await this.i18nService.translate(`errors.${errorKey}`, rpcLang);
              } catch {
                message = rpcMessage as string;
              }
            } else {
              message = rpcMessage as string;
            }
          } else {
            message = rpcMessage as string;
          }
        } else {
          message = rpcMessage as string;
        }
        error = rpcError as string;
      }
      // Try to extract error info from object message
      else if (rpcMessage && typeof rpcMessage === 'string') {
        const errorInfo = getErrorByMessage(rpcMessage);

        if (errorInfo) {
          status = errorInfo.status;
          // Try to localize the error message
          if (this.i18nService) {
            const errorKey = Object.keys(ERROR_MESSAGES).find(
              (key) => ERROR_MESSAGES[key as keyof typeof ERROR_MESSAGES].message === errorInfo.message
            );
            if (errorKey) {
              try {
                message = await this.i18nService.translate(`errors.${errorKey}`, lang);
              } catch {
                message = errorInfo.message;
              }
            } else {
              message = errorInfo.message;
            }
          } else {
            message = errorInfo.message;
          }
          error = errorInfo.error;
        } else {
          // Use the error object's message if no specific handler found
          if (this.i18nService) {
            try {
              message = await this.i18nService.translate('errors.INTERNAL_SERVER_ERROR', lang)
                .catch(() => (rpcMessage as string) || 'Internal server error');
            } catch {
              message = (rpcMessage as string) || 'Internal server error';
            }
          } else {
            message = (rpcMessage as string) || 'Internal server error';
          }
          error = (rpcError as string | undefined) || 'Internal Server Error';
        }
      }
    }

    // Log the processed error with context
    // Detailed HTTP request/response logging is handled by LoggingMiddleware
    // Use appropriate log level based on status code:
    // - 5xx: ERROR (server errors)
    // - 503: WARN (service unavailable - expected in microservices)
    // - 4xx: DEBUG (client errors - expected business logic)
    const logLevel = status >= 500 
      ? (status === 503 ? 'warn' : 'error') // 503 is expected, log as warn
      : 'debug'; // 4xx are client errors, log as debug

    if (isRpcException) {
      // RpcException is already properly formatted, just log the summary
      if (logLevel === 'error') {
      this.logger.error(
        `${request.method} ${request.url} - ${status} - ${message}`,
      );
      } else if (logLevel === 'warn') {
        this.logger.warn(
          `${request.method} ${request.url} - ${status} - ${message}`,
        );
      } else {
        this.logger.debug(
          `${request.method} ${request.url} - ${status} - ${message}`,
        );
      }
    } else if (exception instanceof Error) {
      // Include stack trace for unexpected errors
      if (logLevel === 'error') {
      this.logger.error(
        `${request.method} ${request.url} - ${status} - ${message}`,
        exception.stack,
      );
      } else if (logLevel === 'warn') {
        this.logger.warn(
          `${request.method} ${request.url} - ${status} - ${message}`,
        );
      } else {
        this.logger.debug(
          `${request.method} ${request.url} - ${status} - ${message}`,
        );
      }
    } else {
      // Unknown error type - log the full object
      if (logLevel === 'error') {
      this.logger.error(
        `${request.method} ${request.url} - ${status} - ${message}`,
        exception,
      );
      } else if (logLevel === 'warn') {
        this.logger.warn(
          `${request.method} ${request.url} - ${status} - ${message}`,
        );
      } else {
        this.logger.debug(
          `${request.method} ${request.url} - ${status} - ${message}`,
        );
      }
    }

    // Send standardized error response
    const errorResponse: {
      statusCode: number;
      message: string;
      error: string;
      timestamp: string;
      path: string;
      method: string;
      details?: unknown;
      stack?: string;
    } = {
      statusCode: status,
      message,
      error,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
    };

    // Include details if available
    if (details !== undefined) {
      errorResponse.details = details;
    }

    // Don't expose stack traces in production
    if (
      config<string>('NODE_ENV') === 'development' &&
      exception instanceof Error
    ) {
      errorResponse.stack = exception.stack;
    }

    response.status(status).json(errorResponse);
  }
}
