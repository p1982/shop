import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { getLanguageFromRequest } from './i18n/i18n-helper';

/**
 * Extended Request interface with lang property for i18n
 */
interface RequestWithLang extends Request {
  lang?: string;
}

/**
 * Middleware for logging HTTP requests and responses
 *
 * This middleware automatically logs:
 * - Incoming requests (method, path, body, query, params)
 * - Outgoing responses (status code, execution time)
 * - Errors
 *
 * Provides centralized logging logic for all HTTP requests
 */
@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl, body, query, params } = req;
    const startTime = Date.now();

    // Convert ParsedQs to Record<string, string | string[] | undefined>
    const queryRecord: Record<string, string | string[] | undefined> = {};
    for (const [key, value] of Object.entries(query)) {
      if (typeof value === 'string') {
        queryRecord[key] = value;
      } else if (Array.isArray(value)) {
        // Convert array of ParsedQs to array of strings
        queryRecord[key] = value.map(v => typeof v === 'string' ? v : String(v));
      } else if (value !== null && typeof value === 'object') {
        // Handle nested ParsedQs objects - convert to string
        queryRecord[key] = JSON.stringify(value);
      }
    }

    // Extract and attach language to request for i18n
    const lang = getLanguageFromRequest(req.headers, queryRecord);
    (req as RequestWithLang).lang = lang;

    // Log incoming request
    this.logger.log(`${method} ${originalUrl} - Incoming request`);

    // Log request details (excluding sensitive data)
    const requestDetails: Record<string, unknown> = {};
    if (Object.keys(query).length > 0) {
      requestDetails['query'] = query;
    }
    if (Object.keys(params).length > 0) {
      requestDetails['params'] = params;
    }
    if (body && Object.keys(body).length > 0) {
      // Mask sensitive fields
      const sanitizedBody = this.sanitizeBody(body as Record<string, unknown>);
      requestDetails['body'] = sanitizedBody;
    }

    if (Object.keys(requestDetails).length > 0) {
      this.logger.debug(JSON.stringify(requestDetails));
    }

    // Capture response finish event
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const { statusCode } = res;

      if (statusCode >= 400) {
        this.logger.error(
          `${method} ${originalUrl} ${statusCode} - ${duration}ms`,
        );
      } else {
        this.logger.log(
          `${method} ${originalUrl} ${statusCode} - ${duration}ms`,
        );
      }
    });

    // Capture response close event (client disconnected)
    res.on('close', () => {
      const duration = Date.now() - startTime;
      if (!res.writableEnded) {
        this.logger.warn(
          `${method} ${originalUrl} - Client disconnected - ${duration}ms`,
        );
      }
    });

    next();
  }

  /**
   * Sanitizes request body by masking sensitive fields
   * @param body - Request body object
   * @returns Sanitized body with masked sensitive fields
   */
  private sanitizeBody(body: Record<string, unknown>): Record<string, unknown> {
    const sensitiveFields = [
      'password',
      'currentPassword',
      'newPassword',
      'token',
      'accessToken',
      'refreshToken',
    ];
    const sanitized = { ...body };

    for (const field of sensitiveFields) {
      if (sanitized[field]) {
        sanitized[field] = '***MASKED***';
      }
    }

    return sanitized;
  }
}
