import { Controller } from '@nestjs/common';
import {
  UserSignupRequest,
  UserSigninRequest,
  UserLoginResponse,
  User,
} from '@shop/shared';
import { UpdateProfileDto } from '@shop/shared/server-index';
import { AuthService } from './auth.service';
import { MessagePattern } from '@nestjs/microservices';

/**
 * Authentication controller for handling microservice authentication requests
 *
 * This controller receives RPC calls from the API Gateway and delegates
 * authentication operations to the AuthService. It handles:
 * - User registration (signup)
 * - User authentication (signin)
 *
 * All methods use MessagePattern decorators to handle microservice communication
 * and return standardized responses with proper error handling.
 *
 * Logging is handled by LoggingMiddleware at the API Gateway level.
 */
@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Handles user registration requests from API Gateway
   *
   * Receives signup data via RPC call, processes registration through AuthService,
   * and returns user data with JWT tokens.
   *
   * @param data - Object containing user registration data
   * @returns Promise<UserLoginResponse> - User data with access and refresh tokens
   */
  @MessagePattern('auth.signup')
  async signup(data: { body: UserSignupRequest }): Promise<UserLoginResponse> {
    const { body } = data;
    // Logging is handled by LoggingMiddleware at API Gateway level
    return await this.authService.signup(body);
  }

  /**
   * Handles user authentication requests from API Gateway
   *
   * Receives signin data via RPC call, processes authentication through AuthService,
   * and returns user data with JWT tokens.
   *
   * @param data - Object containing user signin data
   * @returns Promise<UserLoginResponse> - User data with access and refresh tokens
   */
  @MessagePattern('auth.signin')
  async signin(data: { body: UserSigninRequest }): Promise<UserLoginResponse> {
    const { body } = data;
    // Logging is handled by LoggingMiddleware at API Gateway level
    return await this.authService.signin(body);
  }

  /**
   * Handles update profile requests from API Gateway
   *
   * Receives user ID and update data via RPC call, processes update through AuthService,
   * and returns updated user data.
   *
   * @param data - Object containing user ID and update data
   * @returns Promise<User> - Updated user data
   */
  @MessagePattern('auth.updateProfile')
  async updateProfile(data: {
    userId: number;
    body: UpdateProfileDto;
  }): Promise<User> {
    const { userId, body } = data;
    return await this.authService.updateProfile(userId, body);
  }

  /**
   * Handles forgot password requests from API Gateway
   *
   * Receives email via RPC call, generates reset token, and sends reset email.
   *
   * @param data - Object containing email
   * @returns Promise<{ message: string }> - Success message
   */
  @MessagePattern('auth.forgotPassword')
  async forgotPassword(data: { email: string }): Promise<{ message: string }> {
    return await this.authService.forgotPassword(data.email);
  }

  /**
   * Handles reset password requests from API Gateway
   *
   * Receives reset token and new password via RPC call, validates token, and updates password.
   *
   * @param data - Object containing reset token and new password
   * @returns Promise<{ message: string }> - Success message
   */
  @MessagePattern('auth.resetPassword')
  async resetPassword(data: {
    resetToken: string;
    newPassword: string;
  }): Promise<{ message: string }> {
    return await this.authService.resetPassword(data.resetToken, data.newPassword);
  }

  /**
   * Handles change password requests from API Gateway (authenticated user).
   *
   * Receives userId (from JWT), currentPassword and newPassword via RPC call.
   *
   * @param data - Object containing userId, currentPassword, newPassword
   * @returns Promise<{ message: string }> - Success message
   */
  @MessagePattern('auth.changePassword')
  async changePassword(data: {
    userId: number;
    currentPassword: string;
    newPassword: string;
  }): Promise<{ message: string }> {
    return await this.authService.changePassword(
      data.userId,
      data.currentPassword,
      data.newPassword,
    );
  }

  /**
   * Handles get profile requests from API Gateway
   *
   * Receives authorization header with JWT token via RPC call, verifies token, and returns user profile.
   *
   * @param data - Object containing authorization header
   * @returns Promise<User> - User profile data
   */
  @MessagePattern('auth.profile')
  async getProfile(data: { authHeader: string }): Promise<User> {
    return await this.authService.getProfile(data.authHeader);
  }

  /**
   * Handles email confirmation requests from API Gateway
   *
   * Receives authorization header with JWT token via RPC call, verifies token, and confirms email.
   *
   * @param data - Object containing authorization header
   * @returns Promise<User> - User data with confirmed email
   */
  @MessagePattern('auth.confirmEmail')
  async confirmEmail(data: { authHeader: string }): Promise<User> {
    return await this.authService.confirmEmail(data.authHeader);
  }

  /**
   * Handles refresh token requests from API Gateway.
   *
   * Receives refresh token via RPC call, verifies it, and returns new access/refresh tokens.
   *
   * @param data - Object containing refresh token
   * @returns Promise<UserLoginResponse> - New tokens with user data
   */
  @MessagePattern('auth.refreshToken')
  async refreshToken(data: { refreshToken: string }): Promise<UserLoginResponse> {
    return await this.authService.refreshToken(data.refreshToken);
  }
}
