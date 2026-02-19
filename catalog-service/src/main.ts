import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app/app.module';
import { config } from '@shop/shared';

/**
 * Bootstrap function for Category Service
 *
 * Initializes and starts the Category microservice.
 * This service listens to RabbitMQ queue for category-related requests.
 *
 * Configuration:
 * - Transport: RabbitMQ (RMQ)
 * - Queue: category_queue (durable for message persistence)
 * - Connection: Configured via RABBITMQ_URL environment variable
 *
 * On startup:
 * - Database seed service automatically checks and seeds categories if needed
 * - Starts listening to RabbitMQ queue
 */
async function bootstrap() {
  try {
    // Create NestJS microservice application
    const app = await NestFactory.createMicroservice<MicroserviceOptions>(
      AppModule,
      {
        transport: Transport.RMQ, // Use RabbitMQ for message broker
        options: {
          urls: [
            // RabbitMQ connection URL (default: localhost with guest credentials)
            config<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672'),
          ],
          queue: 'category_queue', // Queue name for receiving category requests
          queueOptions: {
            durable: true, // Queue persists across RabbitMQ server restarts
          },
        },
      },
    );

    // Start listening to RabbitMQ queue
    // DatabaseSeedService will automatically run on module initialization
    await app.listen();
    console.log(
      `🚀 Category Service is running and listening to RabbitMQ queue: category_queue`,
    );
  } catch (error) {
    console.error('❌ Failed to start Category Service:', error);
    process.exit(1);
  }
}

// Start the microservice
bootstrap();
