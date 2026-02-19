import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { HealthService } from './health.service';

@Controller()
export class AppController {
  constructor(private readonly healthService: HealthService) {}

  /**
   * Health check endpoint
   *
   * @returns Health status of the User Auth Service
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  getServiceStatus() {
    return this.healthService.getServiceStatus();
  }
}
