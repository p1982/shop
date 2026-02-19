import { Injectable } from '@nestjs/common';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { UserEntity } from '../repository/User.entity';

/**
 * Token Service for JWT token generation
 *
 * This service handles:
 * - JWT token generation for authenticated users
 * - Token payload creation with user information
 * - Token verification
 *
 * Separated from AuthService to follow Single Responsibility Principle
 * and allow token operations to be reused across different services.
 */
@Injectable()
export class TokenService {
  constructor(private readonly jwtService: JwtService) {}

  /**
   * Generates JWT tokens for authenticated users
   *
   * @param user - User entity containing id and email
   * @param options - Optional JWT sign options (e.g., expiresIn)
   * @returns Promise<string> - Signed JWT token
   */
  async generateJwt(
    user: UserEntity,
    options?: JwtSignOptions,
  ): Promise<string> {
    return this.jwtService.sign(
      {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      options,
    );
  }
  
  /**
   * Verifies and decodes a JWT token
   *
   * @param token - JWT token to verify
   * @param options - Optional JWT verify options (e.g., secret)
   * @returns Decoded token payload
   */
  verify(token: string, options?: { secret?: string }): { userId: number; email: string; name: string | null; role: 'admin' | 'customer' | 'seller' } {
    return this.jwtService.verify(token, options);
  }
}
