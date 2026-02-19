import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppDataSource } from '@shop/shared/server-index';
import { AppController } from './app.controller';
import { HealthService } from './health.service';
import { AuthModule } from '../auth/auth.module';
import { UserEntity } from '../repository/User.entity';
import { ProviderEntity } from '../repository/Provider.entity';

/**
 * User Auth Service Application Module
 *
 * This is the root module for the User Authentication microservice. It:
 * - Configures TypeORM database connection
 * - Registers authentication module for user operations
 * - Provides health check endpoint
 * - Handles microservice RPC calls via RabbitMQ
 *
 * This service runs as a microservice and listens to RabbitMQ queue
 * for authentication requests from the API Gateway.
 */
@Module({
  imports: [
    // Configure environment variables
    ConfigModule.forRoot({
      isGlobal: true, // Make ConfigModule available globally
      envFilePath: ['.env', '.env.local'],
    }),
    // Configure TypeORM database connection
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        ...AppDataSource.options, // Use shared database configuration
        // Register all entities that are used by this microservice
        // AppDataSource.options may already contain entities, but we explicitly
        // add UserEntity and ProviderEntity here to ensure relation metadata
        // like UserEntity#provider is properly registered.
        entities: [UserEntity, ProviderEntity],
      }),
    }),
    // Authentication module for user registration and login
    AuthModule,
  ],
  // Controller for health check endpoint (if HTTP is enabled)
  controllers: [AppController],
  // Health check service provider
  providers: [HealthService],
})
export class AppModule {}
