import { Injectable } from '@nestjs/common';

/**
 * Health Service for Category Service
 *
 * Provides health check and status information for the Category Service.
 * Uses descriptive method names following best practices.
 */
@Injectable()
export class HealthService {
  /**
   * Gets the health status of the Category Service
   *
   * @returns Health status information
   */
  getServiceStatus(): { message: string; status: string; timestamp: string } {
    return {
      message: 'Category Service is running',
      status: 'healthy',
      timestamp: new Date().toISOString(),
    };
  }
}
