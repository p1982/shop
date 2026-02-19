import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import CircuitBreaker from 'opossum';

/**
 * Resilient Microservice Client with Circuit Breaker Pattern
 *
 * This service wraps microservice calls with circuit breaker functionality
 * to prevent cascading failures and improve system resilience.
 *
 * Benefits:
 * - Prevents cascading failures when services are down
 * - Automatic recovery when services come back online
 * - Configurable timeout and error thresholds
 * - Fallback handling for failed requests
 */
@Injectable()
export class ResilientMicroserviceClient {
  private readonly logger = new Logger(ResilientMicroserviceClient.name);
  private readonly breakers: Map<string, CircuitBreaker> = new Map();

  /**
   * Sends a request to a microservice with circuit breaker protection
   *
   * @param client - NestJS ClientProxy instance
   * @param serviceName - Name of the microservice (for logging)
   * @param pattern - Message pattern to send
   * @param data - Data to send with the request
   * @returns Promise with the response
   * @throws Error if circuit is open or request fails
   */
  async send<T = unknown>(
    client: ClientProxy,
    serviceName: string,
    pattern: string,
    data: unknown,
  ): Promise<T> {
    // Create unique key for circuit breaker per service:pattern combination
    // This allows separate circuit breakers for different endpoints
    const breakerKey = `${serviceName}:${pattern}`;
    let breaker = this.breakers.get(breakerKey);

    // Create circuit breaker if it doesn't exist for this service:pattern
    if (!breaker) {
      // Single-argument wrapper so opossum never drops pattern or data
      type FirePayload = { pattern: string; data: unknown };
      const callService = async (params: FirePayload) => {
        const safePattern =
          params?.pattern != null && params.pattern !== ''
            ? params.pattern
            : pattern;
        const safePayload = params?.data != null ? params.data : {};
        try {
          const observable = client.send<T, unknown>(safePattern, safePayload);
          return await firstValueFrom(observable); // Convert Observable to Promise
        } catch (error) {
          // Check if it's a business logic error (4xx) - these should not count as circuit breaker failures
          if (typeof error === 'object' && error !== null) {
            const errorObj = error as Record<string, unknown>;
            const status = errorObj['status'] as number | undefined;

            // If it's a 4xx error (business logic), wrap it in a special error that circuit breaker will ignore
            if (status && status >= 400 && status < 500) {
              // Create a custom error that circuit breaker will treat as "not a failure"
              const businessError = new Error(
                `BUSINESS_LOGIC_ERROR:${status}:${errorObj['message'] || 'Business logic error'}`,
              );
              (
                businessError as unknown as { isBusinessLogic: boolean }
              ).isBusinessLogic = true;
              (
                businessError as unknown as { originalError: unknown }
              ).originalError = error;
              throw businessError;
            }
          }
          // Re-throw technical errors (5xx, timeouts, connection errors)
          throw error;
        }
      };

      // Initialize circuit breaker with configuration
      // Auth operations (signup/signin) need longer timeout due to bcrypt hashing + DB ops
      const isAuthPattern = pattern.startsWith('auth.');
      breaker = new CircuitBreaker(
        (params: FirePayload) => callService(params),
        {
          timeout: isAuthPattern ? 100000 : 3000, // Auth: 10s, others: 3s
          errorThresholdPercentage: 50, // Open circuit when 50% of requests fail
          resetTimeout: 30000, // Wait 30 seconds before attempting to close circuit
          rollingCountTimeout: 60000, // Count errors over rolling 60-second window
          rollingCountBuckets: 10, // Divide 60 seconds into 10 buckets (6 seconds each)
        },
      );

      // Fallback function: called when circuit is open
      // Prevents cascading failures by immediately rejecting requests
      breaker.fallback = () => {
        this.logger.error(
          `Circuit breaker fallback for ${serviceName}:${pattern}`,
        );
        throw new Error(
          `Service ${serviceName} is unavailable. Circuit breaker is open.`,
        );
      };

      // Event: Circuit opens (service is failing)
      // Circuit opens when error threshold is exceeded
      breaker.on('open', () => {
        this.logger.warn(
          `Circuit breaker OPENED for ${serviceName}:${pattern} - Service is failing`,
        );
      });

      // Event: Circuit enters half-open state (testing recovery)
      // After resetTimeout, circuit allows one request to test if service recovered
      breaker.on('halfOpen', () => {
        this.logger.log(
          `Circuit breaker HALF-OPEN for ${serviceName}:${pattern} - Testing recovery`,
        );
      });

      // Event: Circuit closes (service is healthy)
      // Circuit closes when service recovers and requests succeed
      breaker.on('close', () => {
        this.logger.log(
          `Circuit breaker CLOSED for ${serviceName}:${pattern} - Service is healthy`,
        );
      });

      // Event: Request failure (but circuit not yet open)
      // Only log technical failures (timeouts, connection errors), not business logic errors
      breaker.on('failure', (error: Error | undefined) => {
        // Safely handle undefined or missing error message
        if (!error) {
          this.logger.error(
            `Circuit breaker failure for ${serviceName}:${pattern}: Unknown error`,
          );
          return;
        }

        const errorMessage = error?.message || error?.toString() || 'Unknown error';

        // Check if it's a business logic error (wrapped with isBusinessLogic flag)
        const isBusinessLogic = (
          error as unknown as { isBusinessLogic?: boolean }
        ).isBusinessLogic;

        if (isBusinessLogic) {
          // Business logic errors (4xx) should not count as circuit breaker failures
          // They are expected and logged at a lower level
          this.logger.debug(
            `Business logic error for ${serviceName}:${pattern}: ${errorMessage}`,
          );
          // Don't count this as a failure - circuit breaker should ignore it
          return;
        }

        // Check if it's a technical error
        const isTechnicalError =
          errorMessage.includes('timeout') ||
          errorMessage.includes('ECONNREFUSED') ||
          errorMessage.includes('ENOTFOUND') ||
          errorMessage.includes('ETIMEDOUT') ||
          !errorMessage.includes('BUSINESS_LOGIC_ERROR'); // Not a business logic error

        if (isTechnicalError) {
          this.logger.error(
            `Circuit breaker failure for ${serviceName}:${pattern}: ${errorMessage}`,
          );
        } else {
          // Other errors - log at debug level
          this.logger.debug(
            `Error for ${serviceName}:${pattern}: ${errorMessage}`,
          );
        }
      });

      // Store circuit breaker in map for reuse
      this.breakers.set(breakerKey, breaker);
    }

    // Execute request through circuit breaker (single object so both pattern and data always passed)
    const safeData = data ?? {};
    try {
      return (await breaker.fire({ pattern, data: safeData })) as T;
    } catch (error) {
      // Check if it's a Circuit Breaker open error
      if (
        error instanceof Error &&
        ((error as Error & { code?: string }).code === 'EOPENBREAKER' ||
          error.message === 'Breaker is open')
      ) {
        // Circuit Breaker is open - service is unavailable
        this.logger.warn(
          `Circuit Breaker is OPEN for ${serviceName}:${pattern} - Service is unavailable. ` +
            `Circuit will attempt to recover after timeout.`,
        );
        // Re-throw as a service unavailable exception (503 status)
        throw new ServiceUnavailableException(
          `Service ${serviceName} is currently unavailable. Please try again later.`,
        );
      }

      // Check if it's a wrapped business logic error
      if (
        error instanceof Error &&
        (error as unknown as { isBusinessLogic?: boolean }).isBusinessLogic
      ) {
        // Extract original RpcException from wrapped error
        const originalError = (error as unknown as { originalError?: unknown })
          .originalError;
        if (originalError) {
          // Re-throw original RpcException for GlobalExceptionFilter
          throw originalError;
        }
      }

      // Check if it's a properly formatted RpcException (business logic error)
      if (typeof error === 'object' && error !== null) {
        const errorObj = error as Record<string, unknown>;
        const hasRpcFormat =
          errorObj['status'] && errorObj['message'] && errorObj['error'];

        if (hasRpcFormat) {
          // RpcException - business logic error, don't log as technical error
          // It will be handled by GlobalExceptionFilter
          const status = errorObj['status'] as number;
          const message = errorObj['message'] as string;

          // Only log 5xx errors as technical errors, 4xx are business logic
          if (status >= 500) {
            this.logger.error(
              `Technical error calling ${serviceName}:${pattern} - ${status}: ${message}`,
            );
          } else {
            // 4xx errors are expected business logic errors
            this.logger.debug(
              `Business logic error calling ${serviceName}:${pattern} - ${status}: ${message}`,
            );
          }
        } else {
          // Unknown error format - log as error
          this.logger.error(
            `Unknown error calling ${serviceName}:${pattern} - ${error instanceof Error ? error.message : JSON.stringify(error)}`,
          );
        }
      } else if (error instanceof Error) {
        // Generic Error - check if it's technical or business logic
        const errorMessage = error.message || error.toString() || 'Unknown error';
        const isTechnicalError =
          errorMessage.includes('timeout') ||
          errorMessage.includes('ECONNREFUSED') ||
          errorMessage.includes('ENOTFOUND') ||
          errorMessage.includes('ETIMEDOUT') ||
          errorMessage.includes('Breaker is open');

        if (isTechnicalError) {
          this.logger.error(
            `Technical error calling ${serviceName}:${pattern} - ${errorMessage}`,
          );
        } else {
          this.logger.debug(
            `Error calling ${serviceName}:${pattern} - ${errorMessage}`,
          );
        }
      } else {
        // Unknown error type
        this.logger.error(
          `Unknown error type calling ${serviceName}:${pattern} - ${JSON.stringify(error)}`,
        );
      }

      // Always re-throw for upstream error handling
      throw error;
    }
  }

  /**
   * Gets the current state of circuit breakers (for monitoring)
   *
   * @returns Map of service names to circuit breaker states
   */
  getCircuitBreakerStates(): Record<string, string> {
    // Convert Map to array of entries and reduce to Record
    return Array.from(this.breakers.entries()).reduce(
      (states, [serviceName, breaker]) => {
        // Convert Status enum to string for return type compatibility
        states[serviceName] = breaker.status
          ? String(breaker.status)
          : 'unknown';
        return states;
      },
      {} as Record<string, string>,
    );
  }
}
