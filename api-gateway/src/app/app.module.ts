import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { JwtModule } from '@nestjs/jwt';
import { AppController } from './app.controller';
import { HealthService } from './health.service';
import { UploadService } from './upload.service';
import { JwtHelperService } from './jwt-helper.service';
import { MiddlewareModule } from './middleware.module';
import { ResilientMicroserviceClient } from './resilient-microservice-client.service';
import { MicroserviceClientService } from './microservice-client.service';
import { I18nModule, config } from '@shop/shared';

/**
 * API Gateway Application Module
 *
 * This is the root module for the API Gateway service. It:
 * - Registers microservice clients (User Auth, Category) using RabbitMQ
 * - Configures HTTP controllers for routing requests
 * - Provides health check and circuit breaker services
 * - Sets up middleware for logging and request processing
 *
 * Architecture:
 * - Uses RabbitMQ for reliable inter-service communication
 * - Implements Circuit Breaker pattern for resilience
 * - Routes HTTP requests to appropriate microservices
 */
@Module({
  imports: [
    // Config module for environment variables
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
    }),
    // I18n module for internationalization support
    I18nModule,
    // JWT module for token verification (fallback when user-auth-service is unavailable)
    JwtModule.register({
      secret: config<string>('JWT_SECRET', 'your-secret-key'),
      signOptions: { expiresIn: '1h' },
    }),
    // Register microservice clients with RabbitMQ transport
    ClientsModule.register([
      {
        name: 'USER_AUTH_SERVICE',
        transport: Transport.RMQ, // RabbitMQ message broker
        options: {
          urls: [
            config<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672'),
          ],
          queue: 'user_auth_queue', // Queue name for user authentication service
          queueOptions: {
            durable: true, // Queue survives RabbitMQ server restarts
          },
        },
      },
      {
        name: 'CATEGORY_SERVICE',
        transport: Transport.RMQ, // RabbitMQ message broker
        options: {
          urls: [
            config<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672'),
          ],
          queue: 'category_queue', // Queue name for category service
          queueOptions: {
            durable: true, // Queue survives RabbitMQ server restarts
          },
        },
      },
    ]),
    // Middleware module for logging and request processing
    MiddlewareModule,
  ],
  // HTTP controllers for handling client requests
  controllers: [AppController],
  // Service providers for dependency injection
  providers: [
    HealthService, // Health check service
    UploadService, // Profile photo upload and storage
    JwtHelperService, // JWT token decoding helper
    ResilientMicroserviceClient, // Circuit breaker implementation
    MicroserviceClientService, // Microservice client wrapper
  ],
})
export class AppModule {}
