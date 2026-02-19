import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { config } from '@shop/shared';

/**
 * JWT Helper Service
 *
 * Provides utility methods for decoding JWT tokens without calling user-auth-service.
 * Used when user-auth-service is unavailable but we still need to extract userId from token.
 */
@Injectable()
export class JwtHelperService {
  constructor(private readonly jwtService: JwtService) {}

  /**
   * Extracts userId from JWT token without calling user-auth-service
   *
   * @param authHeader - Authorization header (Bearer token)
   * @returns userId from token payload
   * @throws UnauthorizedException if token is invalid or expired
   */
  getUserIdFromToken(authHeader: string | undefined): number {
    if (!authHeader?.trim()) {
      throw new UnauthorizedException('Authorization required');
    }

    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      throw new UnauthorizedException('Invalid token format');
    }

    try {
      const decoded = this.jwtService.verify(token, {
        secret: config<string>('JWT_SECRET'),
      });

      if (!decoded?.userId || typeof decoded.userId !== 'number') {
        throw new UnauthorizedException('Invalid token payload');
      }

      return decoded.userId;
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'name' in error) {
        const errorName = (error as { name?: string }).name;
        if (errorName === 'JsonWebTokenError' || errorName === 'TokenExpiredError') {
          throw new UnauthorizedException('Invalid or expired token');
        }
      }
      throw error;
    }
  }
}
