import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { LoggingMiddleware } from '@shop/shared/server-index';
import { AppController } from './app.controller';

/**
 * Middleware module for API Gateway
 *
 * This module configures middleware for the API Gateway application,
 * including logging middleware for HTTP requests.
 */
@Module({})
export class MiddlewareModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggingMiddleware).forRoutes(AppController);
  }
}
