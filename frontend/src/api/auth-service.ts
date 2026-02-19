import apiInstance from '.';
import ApiServices from './abstract-api-services';
import { UserSigninRequest, UserLoginResponse, User, UpdateProfileRequest } from '@shop/shared';
import { UserSignupRequest } from '@shop/shared';
import { ENDPOINTS } from '@shop/shared';
import { sessionStorage } from '@/store/user/session-storage';

/**
 * Authentication Service
 * 
 * Handles all authentication-related API calls including:
 * - User registration (signup)
 * - User authentication (signin)
 * - Password recovery (forgot/reset password)
 * - User profile management (get/update profile)
 * 
 * All methods automatically include authentication tokens from session storage
 * when making authenticated requests.
 * 
 * @example
 * ```typescript
 * import authService from '@/api/auth-service';
 * 
 * // Sign up a new user
 * const response = await authService.signup({
 *   email: 'user@example.com',
 *   password: 'SecurePass123',
 *   name: 'John Doe'
 * });
 * 
 * // Sign in
 * const loginResponse = await authService.signin({
 *   email: 'user@example.com',
 *   password: 'SecurePass123'
 * });
 * ```
 */
class AuthService extends ApiServices {
  constructor() {
    super(apiInstance);
  }

  /**
   * Register a new user
   * 
   * Creates a new user account and returns user data with JWT tokens.
   * Tokens are automatically stored in session storage.
   * 
   * @param data - User registration data (email, password, name, optional role)
   * @returns Promise resolving to user data with access and refresh tokens
   * @throws Error if user already exists or validation fails
   * 
   * @example
   * ```typescript
   * const response = await authService.signup({
   *   email: 'user@example.com',
   *   password: 'SecurePass123',
   *   name: 'John Doe',
   *   role: 'customer'
   * });
   * ```
   */
  async signup(data: UserSignupRequest): Promise<UserLoginResponse> {
    return this.post(ENDPOINTS.AUTH_SIGNUP, data);
  }

  /**
   * Authenticate a user
   * 
   * Validates user credentials and returns user data with JWT tokens.
   * Tokens are automatically stored in session storage.
   * 
   * @param data - User credentials (email, password)
   * @returns Promise resolving to user data with access and refresh tokens
   * @throws Error if credentials are invalid
   * 
   * @example
   * ```typescript
   * const response = await authService.signin({
   *   email: 'user@example.com',
   *   password: 'SecurePass123'
   * });
   * ```
   */
  async signin(data: UserSigninRequest): Promise<UserLoginResponse> {
    return this.post(ENDPOINTS.AUTH_SIGNIN, data);
  }

  /**
   * Request password reset
   * 
   * Initiates password reset flow by sending a reset email to the user.
   * 
   * @param email - User email address
   * @returns Promise resolving to success message
   * @throws Error if email is invalid or user not found
   * 
   * @example
   * ```typescript
   * await authService.forgotPassword('user@example.com');
   * ```
   */
  async forgotPassword(email: string): Promise<{ message: string }> {
    return this.post(ENDPOINTS.AUTH_FORGOT_PASSWORD, { email });
  }

  /**
   * Reset user password
   * 
   * Resets user password using the reset token received via email.
   * 
   * @param resetToken - Password reset token from email
   * @param newPassword - New password (must meet validation requirements)
   * @returns Promise resolving to success message
   * @throws Error if token is invalid or expired
   * 
   * @example
   * ```typescript
   * await authService.resetPassword('reset-token-123', 'NewSecurePass123');
   * ```
   */
  async resetPassword(resetToken: string, newPassword: string): Promise<{ message: string }> {
    return this.post(ENDPOINTS.AUTH_RESET_PASSWORD, { resetToken, newPassword });
  }

  /**
   * Get user profile
   * 
   * Retrieves the current authenticated user's profile information.
   * Requires valid authentication token.
   * 
   * @returns Promise resolving to user profile data
   * @throws Error if user is not authenticated or token is invalid
   * 
   * @example
   * ```typescript
   * const profile = await authService.getProfile();
   * console.log(profile.data.name); // User's name
   * ```
   */
  async getProfile(): Promise<{ data: User }> {
    return this.get(ENDPOINTS.AUTH_PROFILE);
  }

  /**
   * Update user profile
   * 
   * Updates the current authenticated user's profile information.
   * Only provided fields will be updated (partial update).
   * Requires valid authentication token.
   * 
   * @param data - Profile update data (name, email, photoUrl - all optional)
   * @returns Promise resolving to updated user profile data
   * @throws Error if user is not authenticated or update fails
   * 
   * @example
   * ```typescript
   * const updated = await authService.updateProfile({
   *   name: 'John Smith',
   *   email: 'newemail@example.com',
   *   photoUrl: 'https://example.com/photo.jpg'
   * });
   * ```
   */
  async updateProfile(data: UpdateProfileRequest): Promise<{ data: User }> {
    const user = sessionStorage.getUser();
    if (!user?.id) {
      throw new Error('User not authenticated');
    }
    return this.post(ENDPOINTS.AUTH_UPDATE_PROFILE, {
      userId: user.id,
      ...data,
    });
  };

  /**
   * Refresh access token
   * 
   * Refreshes the access token using the refresh token.
   * Returns new access and refresh tokens.
   * 
   * @param refreshToken - Refresh token (optional, can use cookie)
   * @returns Promise resolving to new tokens with user data
   * @throws Error if refresh token is invalid or expired
   * 
   * @example
   * ```typescript
   * const tokens = await authService.refreshToken(refreshToken);
   * // Tokens are automatically stored in session storage
   * ```
   */
  async refreshToken(refreshToken?: string): Promise<UserLoginResponse> {
    return this.post(ENDPOINTS.AUTH_REFRESH, refreshToken ? { refreshToken } : {});
  }

  async logout(): Promise<void> {
    return this.post(ENDPOINTS.AUTH_LOGOUT, {});
  }
}

const authService = new AuthService();

export default authService;
