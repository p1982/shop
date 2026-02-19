import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Res,
  HttpStatus,
  HttpCode,
  Param,
  Headers,
  Logger,
  Req,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiQuery,
  ApiParam,
  ApiBearerAuth,
  ApiCookieAuth,
} from '@nestjs/swagger';
import { Request, Response } from 'express';
import { HealthService } from './health.service';
import { UploadService, MulterFile } from './upload.service';
import { JwtHelperService } from './jwt-helper.service';
import { MicroserviceClientService } from './microservice-client.service';
import { UserLoginResponse, isProduction } from '@shop/shared';
import { LoginDto, CreateUserDto, UpdateProfileDto, ChangePasswordDto } from '@shop/shared/server-index';

/**
 * Main API Gateway Controller
 *
 * This controller handles all HTTP requests to the API Gateway and routes them
 * to appropriate microservices. It provides:
 * - Health check endpoint
 * - User authentication endpoints (signin, signup, profile)
 * - Category endpoints (products, categories)
 *
 * All requests are validated by ValidationPipe, logged by LoggingMiddleware,
 * and protected by Circuit Breaker pattern through MicroserviceClientService.
 */
@ApiTags('API Gateway')
@Controller()
export class AppController {
  private readonly logger = new Logger(AppController.name);

  constructor(
    private readonly healthService: HealthService,
    private readonly uploadService: UploadService,
    private readonly jwtHelper: JwtHelperService,
    private readonly microserviceClient: MicroserviceClientService,
  ) {}

  /**
   * Health check endpoint
   *
   * @returns Health status of the API Gateway
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  getHealthStatus() {
    return this.healthService.getHealthStatus();
  }

  /**
   * User signin endpoint
   *
   * Authenticates a user with email and password.
   * Returns user data with JWT tokens and sets HTTP-only cookies.
   *
   * @param signinData - User credentials (email, password)
   * @param response - Express response object for setting cookies
   * @returns Promise with user data and JWT tokens
   * @throws HttpException if credentials are invalid or service is unavailable
   */
  @Post('auth/signin')
  @ApiTags('auth')
  @ApiOperation({ summary: 'User signin', description: 'Authenticates a user with email and password. Returns user data with JWT tokens and sets HTTP-only cookies.' })
  @ApiBody({ type: LoginDto, description: 'User credentials' })
  @ApiResponse({ status: 200, description: 'User authenticated successfully', schema: { type: 'object' } })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @HttpCode(HttpStatus.OK)
  async signin(
    @Body() signinData: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    // Email is automatically normalized (lowercase, trimmed) by ValidationPipe
    // Data is validated by ValidationPipe (email format, password requirements)
    // Circuit breaker protection prevents cascading failures
    const result =
      await this.microserviceClient.callUserAuthService<UserLoginResponse>(
        'auth.signin',
        { body: signinData },
      );

    // Set HTTP-only cookies for token storage
    // httpOnly prevents XSS attacks, secure flag enables HTTPS-only in production
    // maxAge: 7 days (same as refresh token expiration)
    if (result && result.accessToken && result.refreshToken) {
      response.cookie('refreshToken', result.refreshToken, {
        httpOnly: true, // Prevents JavaScript access (XSS protection)
        secure: isProduction(), // HTTPS only in production
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days in milliseconds
      });
      response.cookie('accessToken', result.accessToken, {
        httpOnly: true,
        secure: isProduction(),
        maxAge: 1 * 60 * 60 * 1000, // 1 hour (access token expiration)
      });
    }

    return result;
  }

  /**
   * User signup endpoint
   *
   * Registers a new user with email and password.
   * Returns user data with JWT tokens and sets HTTP-only cookies.
   *
   * @param signupData - User registration data (email, password, optional role)
   * @param response - Express response object for setting cookies
   * @returns Promise with user data and JWT tokens
   * @throws HttpException if user already exists or service is unavailable
   */
  @Post('auth/signup')
  @ApiTags('auth')
  @ApiOperation({ summary: 'User signup', description: 'Registers a new user with email and password. Returns user data with JWT tokens and sets HTTP-only cookies.' })
  @ApiBody({ type: CreateUserDto, description: 'User registration data' })
  @ApiResponse({ status: 201, description: 'User registered successfully', schema: { type: 'object' } })
  @ApiResponse({ status: 400, description: 'User already exists or validation failed' })
  async signup(
    @Body() signupData: CreateUserDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    // Email is automatically normalized (lowercase, trimmed) by ValidationPipe
    // Password is validated (min length, complexity requirements) by ValidationPipe
    // Circuit breaker protection prevents cascading failures
    const result =
      await this.microserviceClient.callUserAuthService<UserLoginResponse>(
        'auth.signup',
        { body: signupData },
      );

    // Set HTTP-only cookies for token storage
    // httpOnly prevents XSS attacks, secure flag enables HTTPS-only in production
    // maxAge: 7 days (same as refresh token expiration)
    if (result && result.accessToken && result.refreshToken) {
      response.cookie('refreshToken', result.refreshToken, {
        httpOnly: true, // Prevents JavaScript access (XSS protection)
        secure: isProduction(), // HTTPS only in production
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days in milliseconds
      });
      response.cookie('accessToken', result.accessToken, {
        httpOnly: true,
        secure: isProduction(),
        maxAge: 1 * 60 * 60 * 1000, // 1 hour (access token expiration)
      });
    }

    return result;
  }

  /**
   * Get user profile endpoint
   *
   * Retrieves user profile information based on JWT token.
   * Supports both Authorization header (Bearer token) and cookie (accessToken).
   *
   * @param authorization - Authorization header containing Bearer token
   * @param request - Express request object for accessing cookies
   * @returns Promise with user profile data
   * @throws HttpException if token is invalid or service is unavailable
   */
  @Get('auth/profile')
  @ApiTags('auth')
  @ApiOperation({ summary: 'Get user profile', description: 'Retrieves user profile information based on JWT token from Authorization header or cookie.' })
  @ApiBearerAuth('JWT-auth')
  @ApiCookieAuth('accessToken')
  @ApiResponse({ status: 200, description: 'User profile retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid or missing token' })
  @HttpCode(HttpStatus.OK)
  async getProfile(@Headers('authorization') authorization?: string) {
    this.logger.log('4444444444444');
    const raw = authorization;
    const hasAuth =
      typeof raw === 'string' && raw.trim().length > 0;
    const tokenLen = hasAuth
      ? raw.replace(/^Bearer\s+/i, '').trim().length
      : 0;
    this.logger.log(
      `[auth/profile] Authorization: ${hasAuth ? `present, tokenLength=${tokenLen}` : 'missing'}`,
    );
    if (hasAuth && raw) {
      const token = raw.replace(/^Bearer\s+/i, '').trim();
      this.logger.log(`4444444444444 TOKEN: ${token.substring(0, 50)}...`);
    }

    const authHeader = hasAuth && raw ? raw.trim() : '';
    const payload: { authHeader: string } = { authHeader };

    return this.microserviceClient.callUserAuthService(
      'auth.profile',
      payload,
    );
  }

  /**
   * Upload profile photo endpoint
   *
   * Accepts multipart/form-data with field "photo". Saves file to STORAGE_PATH
   * and updates user profile with the new photoUrl.
   */
  @Post('auth/profile/photo')
  @ApiTags('auth')
  @ApiOperation({
    summary: 'Upload profile photo',
    description:
      'Upload avatar image (multipart/form-data, field "photo"). Saves to STORAGE_PATH and updates profile.',
  })
  @ApiBearerAuth('JWT-auth')
  @ApiCookieAuth('accessToken')
  @ApiResponse({ status: 200, description: 'Photo uploaded and profile updated' })
  @ApiResponse({ status: 400, description: 'No file or invalid file type/size' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseInterceptors(FileInterceptor('photo'))
  @HttpCode(HttpStatus.OK)
  async uploadProfilePhoto(
    @Headers('authorization') authorization: string | undefined,
    @UploadedFile() file: MulterFile,
  ) {
    const authHeader = authorization?.trim() || '';
    if (!authHeader) {
      throw new BadRequestException('Authorization required');
    }
    const user = await this.microserviceClient.callUserAuthService<{
      id: number;
      name?: string;
      email?: string;
      photoUrl?: string | null;
    }>('auth.profile', { authHeader });
    if (!user?.id) {
      throw new BadRequestException('User not found');
    }
    const photoUrl = await this.uploadService.saveProfilePhoto(file, user.id);
    await this.microserviceClient.callUserAuthService('auth.updateProfile', {
      userId: user.id,
      body: { photoUrl },
    });
    return { data: { photoUrl }, message: 'Profile photo updated' };
  }

  /**
   * Update user profile endpoint
   *
   * Updates user profile information (name, email, photoUrl).
   *
   * @param data - Object containing userId and update data
   * @returns Promise with updated user profile data
   * @throws HttpException if user not found or service is unavailable
   */
  @Post('auth/profile/update')
  @ApiTags('auth')
  @ApiOperation({ summary: 'Update user profile', description: 'Updates user profile information (name, email, photoUrl). User ID is taken from the JWT.' })
  @ApiBody({ type: UpdateProfileDto, description: 'Profile update data (name, email, photoUrl)' })
  @ApiBearerAuth('JWT-auth')
  @ApiCookieAuth('accessToken')
  @ApiResponse({ status: 200, description: 'Profile updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @HttpCode(HttpStatus.OK)
  async updateProfile(
    @Headers('authorization') authorization: string | undefined,
    @Body() data: { name?: string; email?: string; photoUrl?: string },
  ) {
    const authHeader = authorization?.trim() || '';
    if (!authHeader) {
      throw new BadRequestException('Authorization required');
    }
    const user = await this.microserviceClient.callUserAuthService<{ id: number }>(
      'auth.profile',
      { authHeader },
    );
    if (!user?.id) {
      throw new BadRequestException('User not found');
    }
    return this.microserviceClient.callUserAuthService(
      'auth.updateProfile',
      {
        userId: user.id,
        body: {
          name: data.name,
          email: data.email,
          photoUrl: data.photoUrl,
        },
      },
    );
  }

  /**
   * Forgot password endpoint
   *
   * Initiates password reset flow by sending reset email.
   *
   * @param data - Object containing email
   * @returns Promise with success message
   * @throws HttpException if service is unavailable
   */
  @Post('auth/forgot-password')
  @ApiTags('auth')
  @ApiOperation({ summary: 'Forgot password', description: 'Initiates password reset flow by sending reset email.' })
  @ApiBody({ schema: { type: 'object', properties: { email: { type: 'string', format: 'email' } }, required: ['email'] }, description: 'Email address' })
  @ApiResponse({ status: 200, description: 'Password reset email sent', schema: { type: 'object', properties: { message: { type: 'string' } } } })
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body() data: { email: string }) {
    // Circuit breaker protection prevents cascading failures
    return this.microserviceClient.callUserAuthService(
      'auth.forgotPassword',
      data,
    );
  }

  /**
   * Reset password endpoint
   *
   * Resets user password using reset token.
   *
   * @param data - Object containing reset token and new password
   * @returns Promise with success message
   * @throws HttpException if token invalid or expired
   */
  @Post('auth/reset-password')
  @ApiTags('auth')
  @ApiOperation({ summary: 'Reset password', description: 'Resets user password using reset token.' })
  @ApiBody({ schema: { type: 'object', properties: { resetToken: { type: 'string' }, newPassword: { type: 'string', minLength: 8 } }, required: ['resetToken', 'newPassword'] }, description: 'Reset password data' })
  @ApiResponse({ status: 200, description: 'Password reset successfully', schema: { type: 'object', properties: { message: { type: 'string' } } } })
  @ApiResponse({ status: 400, description: 'Invalid or expired token' })
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() data: { resetToken: string; newPassword: string }) {
    // Circuit breaker protection prevents cascading failures
    return this.microserviceClient.callUserAuthService(
      'auth.resetPassword',
      data,
    );
  }

  /**
   * Change password endpoint (authenticated user)
   *
   * Verifies current password and sets new password. Requires JWT.
   *
   * @param authorization - Authorization header (Bearer token)
   * @param data - currentPassword, newPassword
   * @returns Promise with success message
   */
  @Post('auth/change-password')
  @ApiTags('auth')
  @ApiOperation({ summary: 'Change password', description: 'Changes password for authenticated user. Requires current password and new password.' })
  @ApiBody({ type: ChangePasswordDto, description: 'Current and new password' })
  @ApiBearerAuth('JWT-auth')
  @ApiCookieAuth('accessToken')
  @ApiResponse({ status: 200, description: 'Password changed successfully', schema: { type: 'object', properties: { message: { type: 'string' } } } })
  @ApiResponse({ status: 401, description: 'Unauthorized or wrong current password' })
  @HttpCode(HttpStatus.OK)
  async changePassword(
    @Headers('authorization') authorization: string | undefined,
    @Body() data: { currentPassword: string; newPassword: string },
  ) {
    const authHeader = authorization?.trim() || '';
    if (!authHeader) {
      throw new BadRequestException('Authorization required');
    }
    const user = await this.microserviceClient.callUserAuthService<{ id: number }>(
      'auth.profile',
      { authHeader },
    );
    if (!user?.id) {
      throw new BadRequestException('User not found');
    }
    return this.microserviceClient.callUserAuthService(
      'auth.changePassword',
      {
        userId: user.id,
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      },
    );
  }

  /**
   * Confirm email endpoint
   *
   * Confirms user email address using JWT token from email verification link.
   *
   * @param authorization - Authorization header containing Bearer token
   * @returns Promise with user data
   * @throws HttpException if token invalid or expired
   */
  @Post('auth/confirm-email')
  @ApiTags('auth')
  @ApiOperation({ summary: 'Confirm email', description: 'Confirms user email address using JWT token from email verification link.' })
  @ApiResponse({ status: 200, description: 'Email confirmed successfully', schema: { type: 'object', properties: { id: { type: 'number' }, email: { type: 'string' }, isEmailConfirmed: { type: 'boolean' } } } })
  @ApiResponse({ status: 400, description: 'Invalid or expired token' })
  @HttpCode(HttpStatus.OK)
  async confirmEmail(@Headers('authorization') authorization: string) {
    // Circuit breaker protection prevents cascading failures
    return this.microserviceClient.callUserAuthService('auth.confirmEmail', {
      authHeader: authorization || '',
    });
  }

  /**
   * Refresh token endpoint
   *
   * Refreshes access token using refresh token (from cookie or body).
   * Returns new access and refresh tokens.
   *
   * @param refreshToken - Refresh token from body (optional, can use cookie)
   * @param cookies - Cookies object to read refreshToken cookie
   * @param response - Express response for setting new cookies
   * @returns Promise with new tokens and user data
   */
  @Post('auth/refresh')
  @ApiTags('auth')
  @ApiOperation({ summary: 'Refresh token', description: 'Refreshes access token using refresh token. Returns new access and refresh tokens.' })
  @ApiBody({ schema: { type: 'object', properties: { refreshToken: { type: 'string' } }, required: [] }, description: 'Refresh token (optional if sent via cookie)' })
  @ApiResponse({ status: 200, description: 'Tokens refreshed successfully' })
  @ApiResponse({ status: 401, description: 'Invalid or expired refresh token' })
  @HttpCode(HttpStatus.OK)
  async refreshToken(
    @Body() body: { refreshToken?: string },
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    // Get refresh token from body or cookie
    const refreshToken = body.refreshToken || request.cookies?.refreshToken;
    if (!refreshToken) {
      throw new BadRequestException('Refresh token required');
    }

    const result = await this.microserviceClient.callUserAuthService<UserLoginResponse>(
      'auth.refreshToken',
      { refreshToken },
    );

    // Set new tokens as HTTP-only cookies
    if (result && result.accessToken && result.refreshToken) {
      response.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: isProduction(),
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });
      response.cookie('accessToken', result.accessToken, {
        httpOnly: true,
        secure: isProduction(),
        maxAge: 1 * 60 * 60 * 1000, // 1 hour
      });
    }

    return result;
  }

  /**
   * Logout endpoint
   *
   * Clears authentication cookies (accessToken, refreshToken).
   * Client should also clear local/session storage.
   *
   * @param response - Express response for clearing cookies
   * @returns Success message
   */
  @Post('auth/logout')
  @ApiTags('auth')
  @ApiOperation({ summary: 'Logout', description: 'Clears authentication cookies. Client should clear local storage/session.' })
  @ApiResponse({ status: 200, description: 'Logged out successfully', schema: { type: 'object', properties: { message: { type: 'string' } } } })
  @HttpCode(HttpStatus.OK)
  async logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie('accessToken');
    response.clearCookie('refreshToken');
    return { message: 'Successfully logged out' };
  }

  /**
   * Google OAuth initiation endpoint
   * 
   * Redirects user to Google OAuth consent screen.
   * This endpoint proxies the request to user-auth-service HTTP server.
   * 
   * @route GET /auth/google
   */
  @Get('auth/google')
  @ApiTags('auth')
  @ApiOperation({ summary: 'Initiate Google OAuth', description: 'Redirects user to Google OAuth consent screen. After authorization, Google redirects back to callback URL.' })
  @ApiResponse({ status: 302, description: 'Redirects to Google OAuth consent screen' })
  async googleAuth(@Res() res: Response) {
    // Proxy to user-auth-service HTTP server
    const authServiceUrl = process.env.USER_AUTH_SERVICE_URL || 'http://localhost:4201';
    res.redirect(`${authServiceUrl}/auth/google`);
  }

  /**
   * Google OAuth callback endpoint
   * 
   * Handles the redirect from Google after user authorization.
   * This endpoint proxies the callback request to user-auth-service HTTP server.
   * 
   * @route GET /auth/google/redirect
   */
  @Get('auth/google/redirect')
  @ApiTags('auth')
  @ApiOperation({ summary: 'Google OAuth callback', description: 'Handles the redirect from Google after user authorization. Proxies to user-auth-service for processing.' })
  @ApiResponse({ status: 302, description: 'Redirects to frontend with OAuth result' })
  async googleAuthRedirect(@Res() res: Response, @Query() query: Record<string, string | undefined>) {
    // Proxy callback to user-auth-service HTTP server
    // Pass all query parameters from Google OAuth callback
    const authServiceUrl = process.env.USER_AUTH_SERVICE_URL || 'http://localhost:4201';
    const queryString = new URLSearchParams(query).toString();
    const redirectUrl = queryString 
      ? `${authServiceUrl}/auth/google/redirect?${queryString}`
      : `${authServiceUrl}/auth/google/redirect`;
    res.redirect(redirectUrl);
  }

  /**
   * Facebook OAuth initiation endpoint
   * 
   * Redirects user to Facebook OAuth consent screen.
   * This endpoint proxies the request to user-auth-service HTTP server.
   * 
   * @route GET /auth/facebook
   */
  @Get('auth/facebook')
  @ApiTags('auth')
  @ApiOperation({ summary: 'Initiate Facebook OAuth', description: 'Redirects user to Facebook OAuth consent screen. After authorization, Facebook redirects back to callback URL.' })
  @ApiResponse({ status: 302, description: 'Redirects to Facebook OAuth consent screen' })
  async facebookAuth(@Res() res: Response) {
    // Proxy to user-auth-service HTTP server
    const authServiceUrl = process.env.USER_AUTH_SERVICE_URL || 'http://localhost:4201';
    res.redirect(`${authServiceUrl}/auth/facebook`);
  }

  /**
   * Facebook OAuth callback endpoint
   * 
   * Handles the redirect from Facebook after user authorization.
   * This endpoint proxies the callback request to user-auth-service HTTP server.
   * 
   * @route GET /auth/facebook/redirect
   */
  @Get('auth/facebook/redirect')
  @ApiTags('auth')
  @ApiOperation({ summary: 'Facebook OAuth callback', description: 'Handles the redirect from Facebook after user authorization. Proxies to user-auth-service for processing.' })
  @ApiResponse({ status: 302, description: 'Redirects to frontend with OAuth result' })
  async facebookAuthRedirect(@Res() res: Response, @Query() query: Record<string, string | undefined>) {
    // Proxy callback to user-auth-service HTTP server
    // Pass all query parameters from Facebook OAuth callback
    const authServiceUrl = process.env.USER_AUTH_SERVICE_URL || 'http://localhost:4201';
    const queryString = new URLSearchParams(query).toString();
    const redirectUrl = queryString 
      ? `${authServiceUrl}/auth/facebook/redirect?${queryString}`
      : `${authServiceUrl}/auth/facebook/redirect`;
    res.redirect(redirectUrl);
  }

  /**
   * Get all products endpoint
   *
   * Retrieves a list of all available products from the category service.
   * Supports pagination, sorting, and filtering via query parameters.
   *
   * Query parameters:
   * - page: Page number (default: 1)
   * - limit: Items per page (default: 100)
   * - sortBy: Sort field (title, price, createdAt, updatedAt)
   * - sortOrder: Sort order (asc, desc)
   * - search: Search in title and description
   * - categoryId: Filter by category ID
   *
   * @param query - Query parameters for pagination and filtering
   * @returns Promise with paginated list of products and metadata (total, page, limit, totalPages)
   * @throws HttpException if category service is unavailable
   *
   * Формат відповіді (клієнт сам змінює під себе):
   * {
   *   success: true,
   *   data: {
   *     data: Product[],   // масив продуктів
   *     total: number,     // загальна кількість
   *     page: number,      // поточна сторінка
   *     limit: number,     // кількість на сторінку
   *     totalPages: number
   *   }
   * }
   * Кожен Product: id, title, description, price, categoryId, category, images: [{ id, imgUrl, alt, productId, order }], isFavorite, createdAt, updatedAt.
   * Головне зображення: product.images[0]?.imgUrl (масив відсортований по order).
   */
  @Get('products')
  @ApiTags('products')
  @ApiOperation({ summary: 'Get all products', description: 'Retrieves a list of all available products. Supports pagination, sorting, and filtering via query parameters.' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 100)' })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['title', 'price', 'createdAt', 'updatedAt'], description: 'Sort field' })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'], description: 'Sort order' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search in title and description' })
  @ApiQuery({ name: 'categoryId', required: false, type: Number, description: 'Filter by category ID' })
  @ApiResponse({ status: 200, description: 'Products retrieved successfully' })
  @HttpCode(HttpStatus.OK)
  async getProducts(
    @Query() query: {
      page?: string;
      limit?: string;
      sortBy?: string;
      sortOrder?: 'asc' | 'desc';
      search?: string;
      categoryId?: string;
    },
    @Headers('accept-language') acceptLanguage?: string,
  ) {
    // Parse query parameters
    const params: {
      page?: number;
      limit?: number;
      sortBy?: 'title' | 'price' | 'createdAt' | 'updatedAt';
      sortOrder?: 'asc' | 'desc';
      search?: string;
      categoryId?: number;
      locale?: string;
    } = {};

    if (query.page) {
      params.page = parseInt(query.page, 10);
    }
    if (query.limit) {
      params.limit = parseInt(query.limit, 10);
    }
    if (query.sortBy) {
      params.sortBy = query.sortBy as 'title' | 'price' | 'createdAt' | 'updatedAt';
    }
    if (query.sortOrder) {
      params.sortOrder = query.sortOrder;
    }
    if (query.search) {
      params.search = query.search;
    }
    if (query.categoryId) {
      params.categoryId = parseInt(query.categoryId, 10);
    }
    
    // Extract locale from Accept-Language header
    if (acceptLanguage) {
      const locale = acceptLanguage.toLowerCase().split('-')[0];
      params.locale = locale === 'uk' || locale === 'ua' ? 'uk' : 'en';
    }

    // Circuit breaker protection prevents cascading failures
    const response = await this.microserviceClient.callCategoryService<
      { success: boolean; data: { data: unknown[]; total: number; page: number; limit: number; totalPages: number } }
    >('category.getProducts', params);

    // Log response format for client integration (клієнт сам підлаштується під цей формат)
    const payload = response?.data;
    const items = Array.isArray(payload?.data) ? payload.data : [];
    this.logger.log(
      `GET /api/products response format: { success, data: { data: Product[], total, page, limit, totalPages } }. ` +
        `total=${payload?.total ?? '?'} page=${payload?.page ?? '?'} limit=${payload?.limit ?? '?'} totalPages=${payload?.totalPages ?? '?'} items=${items.length}`,
    );
    if (items.length > 0) {
      const first = items[0] as Record<string, unknown>;
      const keys = Object.keys(first).join(', ');
      const images = (first.images as unknown[] | undefined) ?? [];
      const firstImage = images[0] as Record<string, unknown> | undefined;
      this.logger.log(
        `GET /api/products product shape: keys=[${keys}]. ` +
          `images[].imgUrl for main image. First product sample: images.length=${images.length}, firstImage.imgUrl=${firstImage?.imgUrl ?? 'n/a'}`,
      );
    }

    return response;
  }

  /**
   * Get single product endpoint
   *
   * Retrieves a specific product by ID from the category service.
   * Includes favorite status for authenticated users.
   *
   * @param data - Product ID
   * @returns Promise with product data
   * @throws HttpException if product not found or service is unavailable
   *
   * Формат відповіді (клієнт сам змінює під себе):
   * {
   *   success: true,
   *   data: Product
   * }
   * Product: id, title, description, price, categoryId, category, images: [{ id, imgUrl, alt, productId, order }], isFavorite, createdAt, updatedAt.
   * Головне зображення: product.images[0]?.imgUrl (масив відсортований по order).
   */
  @Get('products/:id')
  @ApiTags('products')
  @ApiOperation({ summary: 'Get product by ID', description: 'Retrieves a specific product by ID. Includes favorite status for authenticated users.' })
  @ApiParam({ name: 'id', type: String, description: 'Product ID' })
  @ApiBearerAuth('JWT-auth')
  @ApiCookieAuth('accessToken')
  @ApiResponse({ status: 200, description: 'Product retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  @HttpCode(HttpStatus.OK)
  async getProduct(
    @Param('id') id: string,
    @Headers('accept-language') acceptLanguage?: string,
    @Headers('authorization') authorization?: string,
  ) {
    // Try to get userId from token (optional - for favorite status)
    let userId: number | undefined;
    try {
      userId = this.jwtHelper.getUserIdFromToken(authorization);
    } catch {
      // User not authenticated or invalid token - continue without userId
      userId = undefined;
    }

    const params: { id: number; locale?: string; userId?: number } = {
      id: parseInt(id, 10),
    };
    
    // Extract locale from Accept-Language header
    if (acceptLanguage) {
      const locale = acceptLanguage.toLowerCase().split('-')[0];
      params.locale = locale === 'uk' || locale === 'ua' ? 'uk' : 'en';
    }

    // Add userId if available (for favorite status)
    if (userId) {
      params.userId = userId;
    }
    
    // Circuit breaker protection prevents cascading failures
    const response = await this.microserviceClient.callCategoryService<{
      success: boolean;
      data: Record<string, unknown>;
    }>('product.findById', params);

    // Log response format for client integration (клієнт сам підлаштується під цей формат)
    const product = response?.data as Record<string, unknown> | undefined;
    if (product) {
      const keys = Object.keys(product).join(', ');
      const images = (product.images as unknown[] | undefined) ?? [];
      const firstImage = images[0] as Record<string, unknown> | undefined;
      this.logger.log(
        `GET /api/products/:id response format: { success, data: Product }. ` +
          `Product keys=[${keys}]. images.length=${images.length}, firstImage.imgUrl=${firstImage?.imgUrl ?? 'n/a'}, isFavorite=${product.isFavorite ?? 'n/a'}`,
      );
    }

    return response;
  }

  /**
   * Get all categories endpoint
   *
   * Retrieves a list of all available categories from the category service.
   * Supports localization via Accept-Language header.
   *
   * @param acceptLanguage - Accept-Language header for locale selection
   * @returns Promise with list of categories
   * @throws HttpException if category service is unavailable
   */
  @Get('categories')
  @ApiTags('categories')
  @ApiOperation({ summary: 'Get all categories', description: 'Retrieves a list of all available categories. Supports localization via Accept-Language header.' })
  @ApiResponse({ status: 200, description: 'Categories retrieved successfully' })
  @HttpCode(HttpStatus.OK)
  async getCategories(
    @Headers('accept-language') acceptLanguage?: string,
  ) {
    const params: { locale?: string } = {};
    
    // Extract locale from Accept-Language header
    if (acceptLanguage) {
      const locale = acceptLanguage.toLowerCase().split('-')[0];
      params.locale = locale === 'uk' || locale === 'ua' ? 'uk' : 'en';
    }

    // Circuit breaker protection prevents cascading failures
    return this.microserviceClient.callCategoryService(
      'category.findAll',
      params,
    );
  }

  /**
   * Confirm order endpoint
   *
   * Confirms an order from user's cart, creates order, clears cart, and sends confirmation email.
   *
   * @param tokenData - Token data containing userId, userEmail, and optional addressId
   * @returns Promise with created order data
   * @throws HttpException if cart is empty or service is unavailable
   */
  @Post('orders/confirm')
  @ApiTags('orders')
  @ApiOperation({ summary: 'Confirm order', description: 'Confirms an order from user\'s cart, creates order, clears cart, and sends confirmation email.' })
  @ApiBody({ schema: { type: 'object', properties: { userId: { type: 'number' }, userEmail: { type: 'string', format: 'email' }, addressId: { type: 'number', nullable: true } }, required: ['userId', 'userEmail'] }, description: 'Order confirmation data' })
  @ApiBearerAuth('JWT-auth')
  @ApiCookieAuth('accessToken')
  @ApiResponse({ status: 200, description: 'Order confirmed successfully' })
  @ApiResponse({ status: 400, description: 'Cart is empty' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @HttpCode(HttpStatus.OK)
  async confirmOrder(@Body() tokenData: { userId: number; userEmail: string; addressId?: number | null }) {
    // Circuit breaker protection prevents cascading failures
    return this.microserviceClient.callCategoryService(
      'order.confirm',
      tokenData,
    );
  }

  /**
   * Get all cities endpoint
   *
   * Retrieves a list of all available cities from the category service.
   *
   * @returns Promise with list of cities
   * @throws HttpException if category service is unavailable
   */
  @Get('cities')
  @ApiTags('cities')
  @ApiOperation({ summary: 'Get all cities', description: 'Retrieves a list of all available cities.' })
  @ApiResponse({ status: 200, description: 'Cities retrieved successfully' })
  @HttpCode(HttpStatus.OK)
  async getCities() {
    // Circuit breaker protection prevents cascading failures
    return this.microserviceClient.callCategoryService(
      'city.findAll',
      {},
    );
  }

  /**
   * Get city by ID endpoint
   *
   * Retrieves a specific city by ID from the category service.
   *
   * @param data - City ID
   * @returns Promise with city data
   * @throws HttpException if city not found or service is unavailable
   */
  @Post('cities/:id')
  @ApiTags('cities')
  @ApiOperation({ summary: 'Get city by ID', description: 'Retrieves a specific city by ID.' })
  @ApiParam({ name: 'id', type: String, description: 'City ID' })
  @ApiBody({ schema: { type: 'object', properties: { id: { type: 'string' } } }, description: 'City ID' })
  @ApiResponse({ status: 200, description: 'City retrieved successfully' })
  @ApiResponse({ status: 404, description: 'City not found' })
  @HttpCode(HttpStatus.OK)
  async getCity(@Param('id') id: string) {
    // Circuit breaker protection prevents cascading failures
    return this.microserviceClient.callCategoryService(
      'city.findById',
      { id: parseInt(id, 10) },
    );
  }

  /**
   * Create city endpoint
   *
   * Creates a new city in the database.
   *
   * @param data - City data (name is required)
   * @returns Promise with created city data
   * @throws HttpException if service is unavailable
   */
  @Post('cities')
  @ApiTags('cities')
  @ApiOperation({ summary: 'Create city', description: 'Creates a new city in the database.' })
  @ApiBody({ schema: { type: 'object', properties: { name: { type: 'string' }, nameEn: { type: 'string', nullable: true }, region: { type: 'string', nullable: true }, postalCode: { type: 'string', nullable: true } }, required: ['name'] }, description: 'City data' })
  @ApiResponse({ status: 201, description: 'City created successfully' })
  @HttpCode(HttpStatus.CREATED)
  async createCity(@Body() data: {
    name: string;
    nameEn?: string | null;
    region?: string | null;
    postalCode?: string | null;
  }) {
    // Circuit breaker protection prevents cascading failures
    return this.microserviceClient.callCategoryService(
      'city.create',
      data,
    );
  }

  /**
   * Create address endpoint
   *
   * Creates a new address for a user.
   *
   * @param data - Address data including userId, cityId, street, building, etc.
   * @returns Promise with created address data
   * @throws HttpException if city not found or service is unavailable
   */
  @Post('addresses')
  @ApiTags('addresses')
  @ApiOperation({ summary: 'Create address', description: 'Creates a new address for a user.' })
  @ApiBody({ schema: { type: 'object', properties: { userId: { type: 'number' }, cityId: { type: 'number' }, street: { type: 'string' }, building: { type: 'string' }, apartment: { type: 'string', nullable: true }, postalCode: { type: 'string', nullable: true }, label: { type: 'string', nullable: true }, isDefault: { type: 'boolean' } }, required: ['userId', 'cityId', 'street', 'building'] }, description: 'Address data' })
  @ApiBearerAuth('JWT-auth')
  @ApiCookieAuth('accessToken')
  @ApiResponse({ status: 201, description: 'Address created successfully' })
  @ApiResponse({ status: 404, description: 'City not found' })
  @HttpCode(HttpStatus.CREATED)
  async createAddress(@Body() data: {
    userId: number;
    cityId: number;
    street: string;
    building: string;
    apartment?: string | null;
    postalCode?: string | null;
    label?: string | null;
    isDefault?: boolean;
  }) {
    // Circuit breaker protection prevents cascading failures
    return this.microserviceClient.callCategoryService(
      'address.create',
      data,
    );
  }

  /**
   * Create address with optional city creation endpoint
   *
   * Creates a new address for a user, optionally creating a city in the same transaction.
   * If city data is provided, the city will be created first, then the address.
   * Both operations are performed in a single database transaction.
   *
   * @param data - Address data including userId, optional cityId or city data, street, building, etc.
   * @returns Promise with created address data
   * @throws HttpException if city creation fails or service is unavailable
   */
  @Post('addresses/with-city')
  @ApiTags('addresses')
  @ApiOperation({ summary: 'Create address with city', description: 'Creates a new address for a user, optionally creating a city in the same transaction. Both operations are atomic - if one fails, both are rolled back.' })
  @ApiBody({ schema: { type: 'object', properties: { userId: { type: 'number' }, cityId: { type: 'number' }, street: { type: 'string' }, building: { type: 'string' }, apartment: { type: 'string', nullable: true }, postalCode: { type: 'string', nullable: true }, label: { type: 'string', nullable: true }, isDefault: { type: 'boolean' }, city: { type: 'object', properties: { name: { type: 'string' }, nameEn: { type: 'string', nullable: true }, region: { type: 'string', nullable: true }, postalCode: { type: 'string', nullable: true } }, required: ['name'] } }, required: ['userId', 'street', 'building'] }, description: 'Address data with optional city data' })
  @ApiBearerAuth('JWT-auth')
  @ApiCookieAuth('accessToken')
  @ApiResponse({ status: 201, description: 'Address and city (if provided) created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid data or city creation failed' })
  @HttpCode(HttpStatus.CREATED)
  async createAddressWithCity(@Body() data: {
    userId: number;
    cityId?: number;
    street: string;
    building: string;
    apartment?: string | null;
    postalCode?: string | null;
    label?: string | null;
    isDefault?: boolean;
    city?: {
      name: string;
      nameEn?: string | null;
      region?: string | null;
      postalCode?: string | null;
    };
  }) {
    // Circuit breaker protection prevents cascading failures
    return this.microserviceClient.callCategoryService(
      'address.createWithCity',
      {
        userId: data.userId,
        cityId: data.cityId,
        street: data.street,
        building: data.building,
        apartment: data.apartment,
        postalCode: data.postalCode,
        label: data.label,
        isDefault: data.isDefault,
        city: data.city,
      },
    );
  }

  /**
   * Get user addresses endpoint
   *
   * Retrieves all addresses for a specific user.
   *
   * @param data - User ID
   * @returns Promise with list of user's addresses
   * @throws HttpException if service is unavailable
   */
  @Post('addresses/user/:userId')
  @ApiTags('addresses')
  @ApiOperation({ summary: 'Get user addresses', description: 'Retrieves all addresses for a specific user.' })
  @ApiParam({ name: 'userId', type: String, description: 'User ID' })
  @ApiBody({ schema: { type: 'object', properties: { userId: { type: 'string' } } }, description: 'User ID' })
  @ApiBearerAuth('JWT-auth')
  @ApiCookieAuth('accessToken')
  @ApiResponse({ status: 200, description: 'Addresses retrieved successfully' })
  @HttpCode(HttpStatus.OK)
  async getUserAddresses(@Param('userId') userId: string) {
    // Circuit breaker protection prevents cascading failures
    return this.microserviceClient.callCategoryService(
      'address.findByUserId',
      { userId: parseInt(userId, 10) },
    );
  }

  /**
   * Get address by ID endpoint
   *
   * Retrieves a specific address by ID.
   *
   * @param data - Address ID and User ID
   * @returns Promise with address data
   * @throws HttpException if address not found or service is unavailable
   */
  @Post('addresses/:id')
  @ApiTags('addresses')
  @ApiOperation({ summary: 'Get address by ID', description: 'Retrieves a specific address by ID.' })
  @ApiParam({ name: 'id', type: String, description: 'Address ID' })
  @ApiBody({ schema: { type: 'object', properties: { id: { type: 'string' }, userId: { type: 'number' } }, required: ['userId'] }, description: 'Address ID and User ID' })
  @ApiBearerAuth('JWT-auth')
  @ApiCookieAuth('accessToken')
  @ApiResponse({ status: 200, description: 'Address retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Address not found' })
  @HttpCode(HttpStatus.OK)
  async getAddress(@Param('id') id: string, @Body() data: { userId: number }) {
    // Circuit breaker protection prevents cascading failures
    return this.microserviceClient.callCategoryService(
      'address.findById',
      { id: parseInt(id, 10), userId: data.userId },
    );
  }

  /**
   * Get all favorites endpoint
   *
   * Retrieves all favorite products for the authenticated user with full product details.
   * Supports localization via Accept-Language header.
   *
   * @param authorization - Authorization header (Bearer token)
   * @param acceptLanguage - Accept-Language header for locale selection
   * @returns Promise with list of favorite products wrapped in data field
   *
   * Формат відповіді (клієнт сам змінює під себе):
   * {
   *   data: Product[]   // масив обраних продуктів
   * }
   * Кожен Product: id, title, description, price, categoryId, category, images: [{ id, imgUrl, alt, productId, order }], createdAt, updatedAt.
   * Головне зображення: product.images[0]?.imgUrl (масив відсортований по order).
   */
  @Get('favorites')
  @ApiTags('favorites')
  @ApiOperation({ summary: 'Get all favorites', description: 'Retrieves all favorite products for the authenticated user with full product details. Supports localization via Accept-Language header.' })
  @ApiBearerAuth('JWT-auth')
  @ApiCookieAuth('accessToken')
  @ApiResponse({ status: 200, description: 'Favorites retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @HttpCode(HttpStatus.OK)
  async getFavorites(
    @Headers('authorization') authorization?: string,
    @Headers('accept-language') acceptLanguage?: string,
  ) {
    // Try to get userId from token directly (fallback when user-auth-service is unavailable)
    let userId: number;
    try {
      userId = this.jwtHelper.getUserIdFromToken(authorization);
    } catch {
      // Fallback: try to get from user-auth-service
      const authHeader = authorization?.trim() || '';
      if (!authHeader) {
        throw new BadRequestException('Authorization required');
      }
      const user = await this.microserviceClient.callUserAuthService<{ id: number }>(
        'auth.profile',
        { authHeader },
      );
      if (!user?.id) {
        throw new BadRequestException('User not found');
      }
      userId = user.id;
    }
    
    // Extract locale from Accept-Language header
    const params: { userId: number; locale?: string } = { userId };
    if (acceptLanguage) {
      const locale = acceptLanguage.toLowerCase().split('-')[0];
      params.locale = locale === 'uk' || locale === 'ua' ? 'uk' : 'en';
    }
    
    const favorites = await this.microserviceClient.callCategoryService<unknown[]>(
      'favorite.getUserFavorites',
      params,
    );
    
    // Log response format for client integration (клієнт сам підлаштується під цей формат)
    const items = Array.isArray(favorites) ? favorites : [];
    this.logger.log(
      `GET /api/favorites response format: { data: Product[] }. ` +
        `items=${items.length}`,
    );
    if (items.length > 0) {
      const first = items[0] as Record<string, unknown>;
      const keys = Object.keys(first).join(', ');
      const images = (first.images as unknown[] | undefined) ?? [];
      const firstImage = images[0] as Record<string, unknown> | undefined;
      this.logger.log(
        `GET /api/favorites product shape: keys=[${keys}]. ` +
          `images[].imgUrl for main image. First product sample: images.length=${images.length}, firstImage.imgUrl=${firstImage?.imgUrl ?? 'n/a'}`,
      );
    }
    
    return { data: favorites };
  }

  /**
   * Toggle favorite endpoint
   *
   * Adds product to favorites if not favorited, removes if already favorited.
   * Returns product with full details.
   *
   * @param authorization - Authorization header (Bearer token)
   * @param productId - Product ID to toggle favorite status
   * @param acceptLanguage - Accept-Language header for locale selection
   * @returns Promise with product data and favorite status
   */
  @Post('favorites/:productId')
  @ApiTags('favorites')
  @ApiOperation({ summary: 'Toggle favorite', description: 'Adds product to favorites if not favorited, removes if already favorited. Returns product with full details.' })
  @ApiParam({ name: 'productId', type: String, description: 'Product ID' })
  @ApiBearerAuth('JWT-auth')
  @ApiCookieAuth('accessToken')
  @ApiResponse({ status: 200, description: 'Favorite toggled successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @HttpCode(HttpStatus.OK)
  async toggleFavorite(
    @Headers('authorization') authorization: string | undefined,
    @Param('productId') productId: string,
    @Headers('accept-language') acceptLanguage?: string,
  ) {
    // Try to get userId from token directly (fallback when user-auth-service is unavailable)
    let userId: number;
    try {
      userId = this.jwtHelper.getUserIdFromToken(authorization);
    } catch {
      // Fallback: try to get from user-auth-service
      const authHeader = authorization?.trim() || '';
      if (!authHeader) {
        throw new BadRequestException('Authorization required');
      }
      const user = await this.microserviceClient.callUserAuthService<{ id: number }>(
        'auth.profile',
        { authHeader },
      );
      if (!user?.id) {
        throw new BadRequestException('User not found');
      }
      userId = user.id;
    }
    const productIdNum = parseInt(productId, 10);
    if (isNaN(productIdNum)) {
      throw new BadRequestException('Invalid product ID');
    }
    
    // Extract locale from Accept-Language header
    const productParams: { id: number; locale?: string } = { id: productIdNum };
    if (acceptLanguage) {
      const locale = acceptLanguage.toLowerCase().split('-')[0];
      productParams.locale = locale === 'uk' || locale === 'ua' ? 'uk' : 'en';
    }
    
    // Check if already favorite
    const isFavorite = await this.microserviceClient.callCategoryService<boolean>(
      'favorite.isFavorite',
      { userId, productId: productIdNum },
    );
    
    if (isFavorite) {
      // Remove favorite
      await this.microserviceClient.callCategoryService(
        'favorite.remove',
        { userId, productId: productIdNum },
      );
      // Get product with full details
      const productResponse = await this.microserviceClient.callCategoryService<{ success: boolean; data: unknown }>(
        'product.findById',
        productParams,
      );
      return {
        data: productResponse.data,
        message: 'Favorite removed',
        isFavorite: false,
      };
    } else {
      // Add favorite
      await this.microserviceClient.callCategoryService(
        'favorite.add',
        { userId, productId: productIdNum },
      );
      // Get product with full details
      const productResponse = await this.microserviceClient.callCategoryService<{ success: boolean; data: unknown }>(
        'product.findById',
        productParams,
      );
      return {
        data: productResponse.data,
        message: 'Favorite added',
        isFavorite: true,
      };
    }
  }
}
