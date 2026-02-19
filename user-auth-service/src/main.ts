import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app/app.module';
import { config } from '@shop/shared';

/**
 * Bootstrap function for User Auth Service
 *
 * Initializes and starts the User Authentication microservice.
 * This service:
 * - Listens to RabbitMQ queue for authentication requests (RPC)
 * - Provides HTTP endpoints for OAuth authentication (Google, Facebook)
 *
 * Configuration:
 * - Transport: RabbitMQ (RMQ) for RPC calls
 * - HTTP Server: For OAuth redirects and callbacks
 * - Queue: user_auth_queue (durable for message persistence)
 * - Connection: Configured via RABBITMQ_URL environment variable
 */
async function bootstrap() {
  // Create hybrid application (both HTTP and microservice)
  const app = await NestFactory.create(AppModule);

  // Enable CORS for OAuth redirects
  app.enableCors({
    origin: [
      config<string>('FRONTEND_URL', 'http://localhost:3000'),
      'http://localhost:3000',
    ],
    credentials: true,
  });

  // Enable global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Connect RabbitMQ microservice for RPC calls
  const microservice = app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [
        config<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672'),
      ],
      queue: 'user_auth_queue',
      queueOptions: {
        durable: true,
      },
    },
  });

  // Start both HTTP server and microservice
  await app.startAllMicroservices();
  
  const port = config<number>('PORT', 4201);
  await app.listen(port);
  
  console.log(
    `🚀 User Auth Service is running:` +
    `\n   - HTTP Server: http://localhost:${port}` +
    `\n   - RabbitMQ Queue: user_auth_queue`,
  );
}

// Start the service
bootstrap();
