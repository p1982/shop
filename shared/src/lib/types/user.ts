import { ApiResponse, PaginatedResponse } from './common';
import { UserEntity } from './entities';

/**
 * User Type
 * 
 * Alias for UserEntity. Represents a user in the system.
 * 
 * @type {User}
 */
export type User = UserEntity;

/**
 * User Signup Request Type
 * 
 * Frontend-compatible type for user registration requests.
 * This is a plain TypeScript interface without decorators to avoid
 * bundling NestJS dependencies in the frontend.
 * 
 * For backend DTOs with validation decorators, use CreateUserDto from '@shop/shared/server-index'
 * 
 * @type {UserSignupRequest}
 */
export interface UserSignupRequest {
  email: string;
  password: string;
  name: string;
  role?: 'admin' | 'customer' | 'seller';
}

/**
 * User Signin Request Type
 * 
 * Frontend-compatible type for user authentication requests.
 * This is a plain TypeScript interface without decorators to avoid
 * bundling NestJS dependencies in the frontend.
 * 
 * For backend DTOs with validation decorators, use LoginDto from '@shop/shared/server-index'
 * 
 * @type {UserSigninRequest}
 */
export interface UserSigninRequest {
  email: string;
  password: string;
}

/**
 * Update Profile Request Type
 * 
 * Frontend-compatible type for profile update requests.
 * This is a plain TypeScript interface without decorators to avoid
 * bundling NestJS dependencies in the frontend.
 * 
 * For backend DTOs with validation decorators, use UpdateProfileDto from '@shop/shared/server-index'
 * 
 * @type {UpdateProfileRequest}
 */
export interface UpdateProfileRequest {
  name?: string;
  email?: string;
  photoUrl?: string;
}

/**
 * User Login Response Interface
 * 
 * Response structure returned after successful user authentication or registration.
 * Contains user data and JWT tokens for session management.
 * 
 * @property user - Authenticated user data
 * @property accessToken - JWT access token (short-lived, used for API requests)
 * @property refreshToken - JWT refresh token (long-lived, used to refresh access token)
 * 
 * @example
 * ```typescript
 * const response: UserLoginResponse = {
 *   user: {
 *     id: 1,
 *     email: 'user@example.com',
 *     name: 'John Doe',
 *     role: 'customer'
 *   },
 *   accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
 *   refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
 * };
 * ```
 */
export interface UserLoginResponse {
  /** Authenticated user data */
  user: User;
  /** JWT access token (short-lived, typically 1 hour) */
  accessToken?: string;
  /** JWT refresh token (long-lived, typically 7 days) */
  refreshToken?: string;
}

// OAuth provider types
export interface OAuthUserData {
  id: number;
  name: string | null;
  email: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Result returned by OAuth provider authentication methods
 * Contains user data and authentication tokens
 */
export interface OAuthProviderResult {
  user: OAuthUserData;
  token: string;
  accessToken: string;
  refreshToken: string;
}

/**
 * Result returned by Passport strategy validate methods
 * Contains user data and JWT token for session management
 */
export interface PassportValidateResult {
  user: OAuthUserData;
  token: string;
}

/**
 * Profile type from passport OAuth strategies (Google, Facebook, etc.)
 * Used to extract user information from OAuth provider responses
 */
export interface ProviderProfile {
  id: string;
  emails?: Array<{ value: string }>;
  name?: {
    givenName?: string;
    familyName?: string;
  };
}

// API response types
export type UsersResponse = PaginatedResponse<User>;
export type UserResponse = ApiResponse<User>;
export type LoginResponse = ApiResponse<UserLoginResponse>;
