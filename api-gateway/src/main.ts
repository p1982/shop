import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app/app.module';
import { GlobalExceptionFilter, config, setGlobalConfigService } from '@shop/shared';
import * as path from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';

/**
 * Bootstrap function for API Gateway
 *
 * Initializes and configures the API Gateway HTTP application.
 * This is the entry point for all client requests, which are then
 * routed to appropriate microservices via RabbitMQ.
 *
 * Features:
 * - CORS configuration for frontend access
 * - Global validation pipe for DTO validation
 * - Global exception filter for error handling
 * - Request logging via middleware
 */
async function bootstrap() {
  // Create NestJS HTTP application (Express adapter for static files)
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Set global config service for use in utilities
  const configService = app.get(ConfigService);
  setGlobalConfigService(configService);

  // Configure CORS (Cross-Origin Resource Sharing)
  // Allows frontend applications to make requests to the API Gateway
  const corsOrigin = config<string>('CORS_ORIGIN');
  const corsOrigins = corsOrigin?.split(',').map((o) => o.trim()).filter(Boolean) || [
    'http://localhost:3000', // Next.js frontend (default)
    'http://localhost:4200', // Alternative frontend port
  ];
  const isDevelopment = config<string>('NODE_ENV') !== 'production';
  app.enableCors({
    // In development allow any origin (e.g. http://192.168.0.106:3000) so that GET /api/auth/profile etc. work from LAN
    origin: isDevelopment ? true : corsOrigins,
    credentials: true, // Allow cookies and authentication headers
  });

  // Set global API prefix (all routes will be prefixed with /api)
  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);

  // Serve uploaded files (avatars) from STORAGE_PATH at /api/uploads
  const storagePath = config<string>('STORAGE_PATH', './uploads');
  const uploadsDir = path.isAbsolute(storagePath)
    ? storagePath
    : path.join(process.cwd(), storagePath);
  app.useStaticAssets(uploadsDir, { prefix: '/api/uploads/' });

  // Enable global validation pipe for automatic DTO validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Automatically removes properties without decorators
      forbidNonWhitelisted: true, // Throws error if non-whitelisted properties exist
      transform: true, // Automatically transforms input data to DTO types
      transformOptions: {
        enableImplicitConversion: true, // Allows implicit type conversion
      },
    }),
  );

  // Register global exception filter for consistent error responses
  // This filter catches all unhandled exceptions and formats them uniformly
  // I18nService will be injected automatically if I18nModule is imported in AppModule
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Configure Swagger/OpenAPI documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Shop API')
    .setDescription('API Gateway for Shop microservices architecture')
    .setVersion('1.0')
    .addTag('auth', 'Authentication endpoints')
    .addTag('products', 'Product management endpoints')
    .addTag('categories', 'Category management endpoints')
    .addTag('orders', 'Order management endpoints')
    .addTag('cities', 'City management endpoints')
    .addTag('addresses', 'Address management endpoints')
    .addTag('health', 'Health check endpoints')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth', // This name here is important for matching up with @ApiBearerAuth() in your controller!
    )
    .addCookieAuth('accessToken', {
      type: 'http',
      in: 'cookie',
      scheme: 'bearer',
    })
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  // Start HTTP server on configured port
  const port = config<number>('PORT', 4200);
  await app.listen(port);
  console.log(
    `🚀 API Gateway is running on: http://localhost:${port}/${globalPrefix}`,
  );
  console.log(
    `📚 Swagger documentation available at: http://localhost:${port}/api/docs`,
  );
}

// Start the application
bootstrap();
