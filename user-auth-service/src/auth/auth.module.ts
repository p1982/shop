import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import type { StringValue } from 'ms';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { OAuthController } from './oauth.controller';
import { HashService } from './hash.service';
import { TokenService } from './token.service';
import { EmailService } from '../email/email.service';
import { UserRepository } from '../repository/user.repository';
import { ProviderRepository } from '../repository/provider.repository';
import { UserEntity } from '../repository/User.entity';
import { ProviderEntity } from '../repository/Provider.entity';
import { GoogleStrategy } from './google.service';
import { FacebookStrategy } from './facebook.service';

/**
 * Authentication Module
 *
 * This module encapsulates all authentication-related functionality:
 * - User registration (signup)
 * - User authentication (signin)
 * - OAuth authentication (Google, Facebook)
 * - JWT token generation
 * - Password hashing
 * - User data access (Repository Pattern)
 *
 * Dependencies:
 * - TypeORM: Database access for UserEntity
 * - JWT Module: Token generation and validation
 * - Passport Module: OAuth strategies (Google, Facebook)
 */
@Module({
  imports: [
    // Register UserEntity and ProviderEntity for TypeORM repository injection
    TypeOrmModule.forFeature([UserEntity, ProviderEntity]),
    // Configure Passport module for OAuth strategies
    PassportModule.register({ defaultStrategy: 'jwt' }),
    // Configure JWT module with secret and default expiration
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'your-secret-key',
        signOptions: {
          expiresIn: (configService.get<string>('JWT_EXPIRES_IN') || '1h') as StringValue,
        },
      }),
      inject: [ConfigService],
    }),
  ],
  // Service providers for dependency injection
  providers: [
    AuthService,
    UserRepository,
    ProviderRepository,
    HashService,
    TokenService,
    EmailService,
    // OAuth strategies
    GoogleStrategy,
    FacebookStrategy,
  ],
  // Controllers for handling microservice RPC calls and HTTP OAuth routes
  controllers: [AuthController, OAuthController],
})
export class AuthModule {}
