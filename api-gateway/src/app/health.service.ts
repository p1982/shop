import { Injectable } from '@nestjs/common';

/**
 * Health Service for API Gateway
 *
 * Provides health check and status information for the API Gateway.
 * Uses descriptive method names following best practices.
 */
@Injectable()
export class HealthService {
  /**
   * Gets the health status of the API Gateway
   *
   * @returns Health status information
   */
  getHealthStatus(): { message: string; status: string; timestamp: string } {
    return {
      message: 'API Gateway is running',
      status: 'healthy',
      timestamp: new Date().toISOString(),
    };
  }
}
