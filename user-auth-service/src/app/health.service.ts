import { Injectable } from '@nestjs/common';

/**
 * Health Service for User Auth Service
 *
 * Provides health check and status information for the User Auth Service.
 * Uses descriptive method names following best practices.
 */
@Injectable()
export class HealthService {
  /**
   * Gets the health status of the User Auth Service
   *
   * @returns Health status information
   */
  getServiceStatus(): { message: string; status: string; timestamp: string } {
    return {
      message: 'User Auth Service is running',
      status: 'healthy',
      timestamp: new Date().toISOString(),
    };
  }
}
