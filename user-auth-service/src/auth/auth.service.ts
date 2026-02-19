import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import {
  UserLoginResponse,
  User,
  OAuthProviderResult,
  ProviderProfile,
  config,
  isProduction,
} from '@shop/shared';
import {
  CreateUserDto,
  LoginDto,
  UpdateProfileDto,
  createRpcException,
} from '@shop/shared/server-index';
import { UserRepository } from '../repository/user.repository';
import { HashService } from './hash.service';
import { TokenService } from './token.service';
import { UserEntity } from '../repository/User.entity';
import { ProviderRepository } from '../repository/provider.repository';
import { EmailService } from '../email/email.service';
import { Response } from 'express';
import * as crypto from 'crypto';
import type { StringValue } from 'ms';

/**
 * Authentication service responsible for user registration and authentication
 *
 * This service handles:
 * - User registration with email/password validation
 * - User authentication with credential verification
 *
 * Uses Repository Pattern for data access, HashService for password operations,
 * and TokenService for JWT token generation.
 * All operations use standardized error handling through RpcException
 * for consistent error responses across microservices.
 *
 * Logging is handled by LoggingMiddleware at the API Gateway level.
 */
@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly hashService: HashService,
    private readonly tokenService: TokenService,
    private readonly providerRepository: ProviderRepository,
    private readonly emailService: EmailService,
  ) {}

  /**
   * Registers a new user with name, email and password
   *
   * Validates that the email is unique, hashes the password,
   * creates user record, and generates JWT tokens.
   *
   * @param dto - User registration data (name, email, password)
   * @returns Promise<UserLoginResponse> - User data with access and refresh tokens
   * @throws RpcException - If user already exists or registration fails
   */
  async signup(dto: CreateUserDto): Promise<UserLoginResponse> {
    // Extract validated fields from DTO
    // Email is already normalized (lowercase, trimmed) by ValidationPipe
    const { email, password, name, role } = dto;

    // Step 1: Validate email uniqueness
    // Check if user with this email already exists in the database
    const existingUser = await this.userRepository.findOne({where: {email}});
    if (existingUser) {
      throw new RpcException(createRpcException('USER_ALREADY_EXISTS'));
    }

    // Step 2: Hash password for secure storage
    // Use bcrypt with salt rounds to hash the plain text password
    const hashedPassword = await this.hashService.hash(password);

    // Step 3: Create and save new user entity
    // Create user entity with hashed password and default role
    const user = this.userRepository.create({
      email,
      name,
      password: hashedPassword,
      role: role || 'customer', // Map DTO role to entity role
    });
    await this.userRepository.save(user);

    // Step 4: Generate JWT tokens for authentication
    // Access token expiration time is configurable via JWT_EXPIRES_IN env variable (default: '1h')
    // Refresh token expiration time is configurable via JWT_EXPIRS_IN_LONG env variable (default: '7d')
    const accessToken = await this.tokenService.generateJwt(user, {
      expiresIn: (config<string>('JWT_EXPIRES_IN', '1h')) as StringValue,
    });
    const refreshToken = await this.tokenService.generateJwt(user, {
      expiresIn: (config<string>('JWT_EXPIRS_IN_LONG', '7d')) as StringValue,
    });


    // Step 5: Store refresh token hash in database for token invalidation
    // Hash the refresh token before storing to prevent token theft
    const refreshTokenHash = await this.hashService.hash(refreshToken);
    await this.userRepository.updateRefreshToken(user.id, refreshTokenHash);

    // Step 6: Generate email verification token and send verification email
    // Verification token expires in 24 hours
    const verificationToken = await this.tokenService.generateJwt(user, {
      expiresIn: '24h' as StringValue,
    });
    // Send verification email asynchronously (don't block registration)
    this.emailService.sendVerificationEmail(email, verificationToken, name).catch((error) => {
      console.error('Failed to send verification email:', error);
      // Don't throw - email failure shouldn't break registration
    });

    // Step 7: Return sanitized user data with tokens
    // Remove sensitive fields (password, refreshTokenHash) from response
    return {
      user: this.sanitizeUser(user),
      accessToken,
      refreshToken,
    };
  }

  /**
   * Authenticates user with email and password
   *
   * Validates user exists, verifies password, generates JWT tokens.
   *
   * @param dto - User signin data (email, password)
   * @returns Promise<UserLoginResponse> - User data with access and refresh tokens
   * @throws RpcException - If user not found or invalid credentials
   */
  async signin(dto: LoginDto): Promise<UserLoginResponse> {
    const { email, password } = dto;

    // Step 1: Find user by email address
    // Search for user in database using normalized email (lowercase, trimmed)
    const user = await this.userRepository.findOne({where: {email}});
    if (!user) {
      throw new RpcException(createRpcException('USER_NOT_FOUND'));
    }

    // Step 2: Verify password exists
    // Check if user has a password set (should always be true for valid users)
    if (!user.password) {
      throw new RpcException(createRpcException('INVALID_CREDENTIALS'));
    }

    // Step 3: Validate password
    // Compare plain text password with stored hashed password using bcrypt
    const isPasswordValid = await this.hashService.compare(
      password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new RpcException(createRpcException('INVALID_CREDENTIALS'));
    }

    // Step 4: Check if account is active
    // Verify that the user account is not deleted/disabled
    if (user.deleted) {
      throw new RpcException(createRpcException('ACCOUNT_DISABLED'));
    }

    // Step 5: Generate JWT tokens for authenticated session
    // Access token expiration time is configurable via JWT_EXPIRES_IN env variable (default: '1h')
    // Refresh token expiration time is configurable via JWT_EXPIRS_IN_LONG env variable (default: '7d')
    const accessToken = await this.tokenService.generateJwt(user, {
      expiresIn: (config<string>('JWT_EXPIRES_IN', '1h')) as StringValue,
    });
    const refreshToken = await this.tokenService.generateJwt(user, {
      expiresIn: (config<string>('JWT_EXPIRS_IN_LONG', '7d')) as StringValue,
    });


    // Step 6: Store refresh token hash in database
    // Hash the refresh token before storing for security and token invalidation
    const refreshTokenHash = await this.hashService.hash(refreshToken);
    await this.userRepository.updateRefreshToken(user.id, refreshTokenHash);

    // Step 7: Return sanitized user data with tokens
    // Remove sensitive fields (password, refreshTokenHash) from response
    return {
      user: this.sanitizeUser(user),
      accessToken,
      refreshToken,
    };
  }

  /**
   * Removes sensitive fields from user entity before sending to client
   *
   * This method ensures that sensitive information like passwords and token hashes
   * are never exposed in API responses, maintaining security best practices.
   *
   * @param user - User entity with potentially sensitive fields
   * @returns User object without password and refreshTokenHash fields
   */
  private sanitizeUser(user: UserEntity): User {
    // Destructure to remove sensitive fields (password, refreshTokenHash)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, refreshTokenHash, ...safeUser } = user;
    return safeUser as unknown as User;
  }

  /**
   * Finds or creates a user based on OAuth provider profile (Google, Facebook, etc.)
   *
   * This method handles OAuth authentication flow:
   * 1. Finds or creates provider entity based on external provider ID
   * 2. Finds or creates user associated with the provider
   * 3. Generates JWT tokens for authentication
   * 4. Stores refresh token hash for security
   * 5. Sets HTTP-only cookies for token storage
   *
   * @param profile - OAuth provider profile containing user information
   * @param providerName - Name of the OAuth provider ('google', 'facebook', etc.)
   * @param res - Express response object for setting cookies (can be null)
   * @returns Promise with user data and JWT tokens
   */
  async findOrCreateUserByProvider(
    profile: ProviderProfile,
    providerName: string,
    res: Response | null,
  ): Promise<OAuthProviderResult> {
    // Extract user information from OAuth provider profile
    const { id, emails, name } = profile;

    // Step 1: Find or create provider entity
    // Search for existing provider by external provider ID and name
    let provider = await this.providerRepository.findOne({
      where: { externalProviderId: id, name: providerName },
    });

    // If provider doesn't exist, create a new one
    if (!provider) {
      provider = this.providerRepository.create({
        name: providerName,
        externalProviderId: id,
      });
      await this.providerRepository.save(provider);
    }

    // Step 2: Find or create user associated with the provider
    // Search for user linked to this provider
    let user = await this.userRepository.findOne({
      where: { providerId: provider.id },
      relations: ['provider'],
    });

    // If user doesn't exist, create a new one with provider information
    if (!user) {
      // Extract user name - handle both object and string formats
      // Facebook may return name as string, Google returns object with givenName/familyName
      let userName: string | null = null;
      if (name) {
        if (typeof name === 'string') {
          userName = name;
        } else if (name.givenName) {
          userName = name.givenName;
        } else if (name.familyName) {
          userName = name.familyName;
        }
      }

      user = this.userRepository.create({
        name: userName,
        email: emails?.[0]?.value || null,
        password: null, // OAuth users don't have passwords
        providerId: provider.id,
        provider,
        isEmailConfirmed: true, // OAuth providers verify emails
      });
      await this.userRepository.save(user);
    }

    // Generate JWT tokens for OAuth provider authentication
    // Access token expiration time is configurable via JWT_EXPIRES_IN env variable (default: '1h')
    // Refresh token expiration time is configurable via JWT_EXPIRS_IN_LONG env variable (default: '7d')
    const accessToken = await this.tokenService.generateJwt(user, {
      expiresIn: (config<string>('JWT_EXPIRES_IN', '1h')) as StringValue,
    });
    const refreshToken = await this.tokenService.generateJwt(user, {
      expiresIn: (config<string>('JWT_EXPIRS_IN_LONG', '7d')) as StringValue,
    });

    // Step 3: Store refresh token hash in database for token invalidation
    // Hash the refresh token before storing to prevent token theft
    const refreshTokenHash = await this.hashService.hash(refreshToken);
    await this.userRepository.updateRefreshToken(user.id, refreshTokenHash);

    // Step 4: Set HTTP-only cookies for token storage (if response object is available)
    // Cookies provide secure token storage and prevent XSS attacks
    if (res && res.cookie) {
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true, // Prevents JavaScript access (XSS protection)
        secure: isProduction(), // HTTPS only in production
        sameSite: 'strict', // Prevents CSRF attacks
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days in milliseconds
      });
      res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: isProduction(),
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days in milliseconds
      });
    }

    // Step 5: Return user data and tokens
    // Include both 'token' (for backward compatibility) and 'accessToken' fields
    return {
      token: accessToken, // Return accessToken as token for backward compatibility
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }

  /**
   * Confirms user email address using JWT token from email verification link
   *
   * This method:
   * 1. Extracts and verifies JWT token from Authorization header
   * 2. Finds user by ID from token payload
   * 3. Sets isEmailConfirmed flag to true
   * 4. Returns sanitized user data without password
   *
   * @param authHeader - Authorization header containing Bearer token
   * @returns Promise<User> - User entity with confirmed email
   * @throws RpcException - If token is invalid, expired, or user not found
   */
  async confirmEmail(authHeader: string): Promise<User> {
    try {
      // Step 1: Extract token from Authorization header
      // Remove 'Bearer ' prefix if present
      const token = authHeader?.replace('Bearer ', '');
      if (!token) {
        throw new RpcException(createRpcException('INVALID_TOKEN'));
      }

      // Step 2: Verify and decode JWT token
      // Token contains userId in payload
      const decoded = this.tokenService.verify(token, {
        secret: config<string>('JWT_SECRET'),
      });
      const userId = decoded.userId;

      // Step 3: Find user by ID from token payload
      const user = await this.userRepository.findOne({ where: { id: userId } });
      if (!user) {
        throw new RpcException(createRpcException('USER_NOT_FOUND'));
      }

      // Step 4: Mark email as confirmed
      user.isEmailConfirmed = true;
      await this.userRepository.save(user);

      // Step 5: Remove sensitive data before returning
      delete user.password;
      return user;
    } catch (error) {
      // Handle JWT verification errors
      if (error.name === 'JsonWebTokenError') {
        throw new RpcException(createRpcException('TOKEN_EXPIRED'));
      }
      throw error;
    }
  }

  /**
   * Logs out user by clearing authentication cookies
   *
   * This method removes HTTP-only cookies containing access and refresh tokens,
   * effectively logging out the user. The client will need to authenticate again
   * to access protected resources.
   *
   * @param res - Express response object for clearing cookies
   * @returns Promise<Record<string, string>> - Success message
   * @throws Error - If cookie clearing fails
   */
  async logout(res: Response): Promise<Record<string, string>> {
    try {
      // Clear authentication cookies
      // These cookies were set during login/signup with names 'accessToken' and 'refreshToken'
      res.clearCookie('accessToken');
      res.clearCookie('refreshToken');
      return { message: 'Successfully logged out' };
    } catch (error) {
      throw new Error('Error during logout: ' + error.message);
    }
  }

  /**
   * Gets user profile information using JWT token from Authorization header
   *
   * This method:
   * 1. Extracts and verifies JWT token from Authorization header
   * 2. Finds user by ID from token payload
   * 3. Returns sanitized user data without password
   *
   * @param authHeader - Authorization header containing Bearer token
   * @returns Promise<User> - User entity without sensitive fields
   * @throws RpcException - If token is invalid, expired, or user not found
   */
  async getProfile(authHeader: string): Promise<User> {
    try {
      // Step 1: Extract token from Authorization header
      // Remove 'Bearer ' prefix if present
      const token = authHeader?.replace('Bearer ', '');
      if (!token) {
        throw new RpcException(createRpcException('INVALID_TOKEN'));
      }

      // Step 2: Verify and decode JWT token
      // Token contains userId in payload
      const decoded = this.tokenService.verify(token, {
        secret: config<string>('JWT_SECRET'),
      });
      const userId = decoded.userId;

      // Step 3: Find user by ID from token payload
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new RpcException(createRpcException('USER_NOT_FOUND'));
      }

      // Step 4: Remove sensitive data before returning
      return this.sanitizeUser(user);
    } catch (error) {
      // Handle JWT verification errors
      if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
        throw new RpcException(createRpcException('TOKEN_EXPIRED'));
      }
      throw error;
    }
  }

  /**
   * Updates user profile information
   *
   * Updates user's name, email, and/or photo URL based on provided data.
   * Validates that email is unique if being updated.
   *
   * @param userId - User ID from JWT token
   * @param updateData - Partial user data to update (name, email, photoUrl)
   * @returns Promise<User> - Updated user entity without sensitive fields
   * @throws RpcException - If user not found or email already exists
   */
  async updateProfile(
    userId: number,
    updateData: UpdateProfileDto,
  ): Promise<User> {
    // Step 1: Validate userId (prevents TypeORM "Empty criteria" when gateway sends undefined)
    if (userId == null || typeof userId !== 'number' || Number.isNaN(userId)) {
      throw new RpcException(createRpcException('VALIDATION_FAILED'));
    }
    // Step 2: Find user by ID
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new RpcException(createRpcException('USER_NOT_FOUND'));
    }

    // Step 3: Validate email uniqueness if email is being updated
    if (updateData.email && updateData.email !== user.email) {
      const existingUser = await this.userRepository.findOne({
        where: { email: updateData.email },
      });
      if (existingUser) {
        throw new RpcException(createRpcException('USER_ALREADY_EXISTS'));
      }
    }

    // Step 3: Prepare update data (only include provided fields)
    const updatePayload: Partial<UserEntity> = {};
    if (updateData.name !== undefined) {
      updatePayload.name = updateData.name;
    }
    if (updateData.email !== undefined) {
      updatePayload.email = updateData.email.toLowerCase().trim();
    }
    if (updateData.photoUrl !== undefined) {
      updatePayload.photoUrl = updateData.photoUrl;
    }

    // Step 5: Update user profile
    const updatedUser = await this.userRepository.updateProfile(
      userId,
      updatePayload,
    );

    // Step 6: Remove sensitive data before returning
    return this.sanitizeUser(updatedUser);
  }

  /**
   * Initiates password reset flow
   *
   * Generates a reset token, stores it with expiration date, and sends reset email.
   *
   * @param email - User email address
   * @returns Promise<{ message: string }> - Success message
   * @throws RpcException - If user not found
   */
  async forgotPassword(email: string): Promise<{ message: string }> {
    // Step 1: Find user by email
    const user = await this.userRepository.findOne({
      where: { email: email.toLowerCase().trim() },
    });

    // Step 2: Always return success message (security best practice)
    // Don't reveal if email exists or not
    if (!user) {
      return { message: 'If the email exists, a password reset link has been sent.' };
    }

    // Step 3: Generate secure reset token
    const resetToken = crypto.randomBytes(32).toString('hex');

    // Step 4: Set token expiration (1 hour)
    const resetTokenExpiry = new Date();
    resetTokenExpiry.setHours(resetTokenExpiry.getHours() + 1);

    // Step 5: Save reset token to database
    await this.userRepository.updateResetToken(user.id, resetToken, resetTokenExpiry);

    // Step 6: Send password reset email
    try {
      if (user.email) {
        await this.emailService.sendPasswordResetEmail(user.email, resetToken, user.name);
      }
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      // Don't fail the request if email fails
    }

    return { message: 'If the email exists, a password reset link has been sent.' };
  }

  /**
   * Resets user password using reset token
   *
   * Validates reset token, checks expiration, and updates password.
   *
   * @param resetToken - Password reset token
   * @param newPassword - New password to set
   * @returns Promise<{ message: string }> - Success message
   * @throws RpcException - If token invalid or expired
   */
  async resetPassword(
    resetToken: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    // Step 1: Find user by reset token
    const user = await this.userRepository.findByResetToken(resetToken);
    if (!user) {
      throw new RpcException(createRpcException('INVALID_TOKEN'));
    }

    // Step 2: Check if token is expired
    if (!user.resetTokenExpiry || user.resetTokenExpiry < new Date()) {
      throw new RpcException(createRpcException('TOKEN_EXPIRED'));
    }

    // Step 3: Hash new password
    const hashedPassword = await this.hashService.hash(newPassword);

    // Step 4: Update password and clear reset token
    await this.userRepository.updatePassword(user.id, hashedPassword);

    return { message: 'Password has been reset successfully.' };
  }

  /**
   * Changes password for authenticated user (current password + new password).
   *
   * Verifies current password, then updates to new password.
   * User must have a password set (not OAuth-only account).
   *
   * @param userId - User ID (from JWT)
   * @param currentPassword - Current password for verification
   * @param newPassword - New password to set
   * @returns Promise<{ message: string }> - Success message
   * @throws RpcException - If user not found, no password set, or current password wrong
   */
  async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new RpcException(createRpcException('USER_NOT_FOUND'));
    }
    if (!user.password) {
      throw new RpcException(
        createRpcException('INVALID_CREDENTIALS'), // e.g. OAuth-only account
      );
    }
    const isCurrentValid = await this.hashService.compare(
      currentPassword,
      user.password,
    );
    if (!isCurrentValid) {
      throw new RpcException(createRpcException('INVALID_CREDENTIALS'));
    }
    const hashedPassword = await this.hashService.hash(newPassword);
    await this.userRepository.updatePassword(userId, hashedPassword);
    return { message: 'Password has been changed successfully.' };
  }

  /**
   * Refreshes access token using refresh token.
   *
   * Verifies refresh token, checks if it matches stored hash, and generates new access/refresh tokens.
   *
   * @param refreshToken - Refresh token string
   * @returns Promise<UserLoginResponse> - New access and refresh tokens with user data
   * @throws RpcException - If refresh token invalid, expired, or doesn't match stored hash
   */
  async refreshToken(refreshToken: string): Promise<UserLoginResponse> {
    try {
      // Step 1: Verify refresh token
      const decoded = this.tokenService.verify(refreshToken, {
        secret: config<string>('JWT_SECRET'),
      });
      if (!decoded?.userId) {
        throw new RpcException(createRpcException('INVALID_TOKEN'));
      }

      // Step 2: Find user by ID from token
      const user = await this.userRepository.findById(decoded.userId);
      if (!user) {
        throw new RpcException(createRpcException('USER_NOT_FOUND'));
      }

      // Step 3: Verify refresh token hash matches stored hash
      if (!user.refreshTokenHash) {
        throw new RpcException(createRpcException('INVALID_TOKEN'));
      }
      const isTokenValid = await this.hashService.compare(
        refreshToken,
        user.refreshTokenHash,
      );
      if (!isTokenValid) {
        throw new RpcException(createRpcException('INVALID_TOKEN'));
      }

      // Step 4: Generate new access and refresh tokens
      const accessToken = await this.tokenService.generateJwt(user, {
        expiresIn: (config<string>('JWT_EXPIRES_IN', '1h')) as StringValue,
      });
      const newRefreshToken = await this.tokenService.generateJwt(user, {
        expiresIn: (config<string>('JWT_EXPIRS_IN_LONG', '30d')) as StringValue,
      });

      // Step 5: Update refresh token hash in database
      const refreshTokenHash = await this.hashService.hash(newRefreshToken);
      await this.userRepository.updateRefreshToken(user.id, refreshTokenHash);

      // Step 6: Return new tokens with user data
      return {
        user: this.sanitizeUser(user),
        accessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      if (error instanceof RpcException) {
        throw error;
      }
      throw new RpcException(createRpcException('INVALID_TOKEN'));
    }
  }
}
