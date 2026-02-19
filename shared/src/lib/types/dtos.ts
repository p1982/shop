import {
  IsString,
  IsEmail,
  IsOptional,
  IsEnum,
  MinLength,
  MaxLength,
  Matches,
} from 'class-validator';
import { Transform } from 'class-transformer';

// Conditionally import Swagger decorators only in Node.js environment (backend)
// This prevents Next.js from trying to bundle NestJS dependencies on the client side
type Decorator = (target: unknown, propertyKey?: string | symbol, descriptor?: PropertyDescriptor) => void;

let ApiProperty: (options?: unknown) => Decorator;
let ApiPropertyOptional: (options?: unknown) => Decorator;

if (typeof window === 'undefined') {
  // Server-side only: import Swagger decorators
  try {
    const swagger = require('@nestjs/swagger');
    ApiProperty = swagger.ApiProperty;
    ApiPropertyOptional = swagger.ApiPropertyOptional;
  } catch {
    // Swagger not available, use no-op decorators
    ApiProperty = () => () => {
      // No-op decorator for server-side when Swagger is not available
    };
    ApiPropertyOptional = () => () => {
      // No-op decorator for server-side when Swagger is not available
    };
  }
} else {
  // Client-side: use no-op decorators
  ApiProperty = () => () => {
    // No-op decorator for client-side (decorators are not executed in browser)
  };
  ApiPropertyOptional = () => () => {
    // No-op decorator for client-side (decorators are not executed in browser)
  };
}

/**
 * Base DTO interface for creating entities
 * 
 * @template T - The entity type
 */
export interface CreateDto<T> {
  data: Omit<T, 'id' | 'createdAt' | 'updatedAt' | 'deleted'>;
}

/**
 * User Registration DTO
 * 
 * Data Transfer Object for user registration with validation.
 * Used for creating new user accounts in the system.
 * 
 * @example
 * ```typescript
 * const signupData: CreateUserDto = {
 *   email: 'user@example.com',
 *   password: 'SecurePass123',
 *   name: 'John Doe',
 *   role: 'customer'
 * };
 * ```
 */
export class CreateUserDto {
  /**
   * User email address
   * 
   * Automatically normalized (lowercase, trimmed) before validation.
   * Must be a valid email format and not exceed 255 characters.
   * 
   * @example "user@example.com"
   */
  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
    maxLength: 255,
    format: 'email',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.toLowerCase().trim() : value,
  )
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @IsString({ message: 'Email must be a string' })
  @MaxLength(255, { message: 'Email is too long' })
  email!: string;

  /**
   * User password
   * 
   * Must be at least 8 characters long and contain:
   * - At least one lowercase letter
   * - At least one uppercase letter
   * - At least one number
   * Maximum length is 128 characters.
   * 
   * @example "SecurePass123"
   */
  @ApiProperty({
    description: 'User password. Must be at least 8 characters with uppercase, lowercase, and number',
    example: 'SecurePass123',
    minLength: 8,
    maxLength: 128,
  })
  @IsString({ message: 'Password must be a string' })
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @MaxLength(128, { message: 'Password is too long' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message:
      'Password must contain at least one lowercase letter, one uppercase letter, and one number',
  })
  password!: string;

  /**
   * User full name
   * 
   * Must be between 2 and 45 characters long.
   * 
   * @example "John Doe"
   */
  @ApiProperty({
    description: 'User full name',
    example: 'John Doe',
    minLength: 2,
    maxLength: 45,
  })
  @IsString({ message: 'Name must be a string' })
  @MinLength(2, { message: 'Name must be at least 2 characters long' })
  @MaxLength(45, { message: 'Name is too long' })
  name!: string;

  /**
   * User role
   * 
   * Optional field. Defaults to 'customer' if not provided.
   * Must be one of: 'admin', 'customer', 'seller'
   * 
   * @example "customer"
   */
  @ApiPropertyOptional({
    description: 'User role',
    enum: ['admin', 'customer', 'seller'],
    example: 'customer',
    default: 'customer',
  })
  @IsOptional()
  @IsEnum(['admin', 'customer', 'seller'], {
    message: 'Role must be one of: admin, customer, seller',
  })
  role?: 'admin' | 'customer' | 'seller';
}

/**
 * User Login DTO
 * 
 * Data Transfer Object for user authentication.
 * Used for signing in existing users.
 * 
 * @example
 * ```typescript
 * const loginData: LoginDto = {
 *   email: 'user@example.com',
 *   password: 'SecurePass123'
 * };
 * ```
 */
export class LoginDto {
  /**
   * User email address
   * 
   * Automatically normalized (lowercase, trimmed) before validation.
   * Must be a valid email format and not exceed 255 characters.
   * 
   * @example "user@example.com"
   */
  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
    maxLength: 255,
    format: 'email',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.toLowerCase().trim() : value,
  )
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @IsString({ message: 'Email must be a string' })
  @MaxLength(255, { message: 'Email is too long' })
  email!: string;

  /**
   * User password
   * 
   * Must be at least 8 characters long and contain:
   * - At least one lowercase letter
   * - At least one uppercase letter
   * - At least one number
   * Maximum length is 128 characters.
   * 
   * @example "SecurePass123"
   */
  @ApiProperty({
    description: 'User password',
    example: 'SecurePass123',
    minLength: 8,
    maxLength: 128,
  })
  @IsString({ message: 'Password must be a string' })
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @MaxLength(128, { message: 'Password is too long' })
  password!: string;
}

/**
 * Update Profile DTO
 * 
 * Data Transfer Object for updating user profile information.
 * All fields are optional - only provided fields will be updated.
 * 
 * @example
 * ```typescript
 * const updateData: UpdateProfileDto = {
 *   name: 'John Smith',
 *   email: 'newemail@example.com',
 *   photoUrl: 'https://example.com/photo.jpg'
 * };
 * ```
 */
export class UpdateProfileDto {
  /**
   * User full name
   * 
   * Optional. Must be between 2 and 45 characters if provided.
   * 
   * @example "John Smith"
   */
  @ApiPropertyOptional({
    description: 'User full name',
    example: 'John Smith',
    minLength: 2,
    maxLength: 45,
  })
  @IsOptional()
  @IsString({ message: 'Name must be a string' })
  @MinLength(2, { message: 'Name must be at least 2 characters long' })
  @MaxLength(45, { message: 'Name is too long' })
  name?: string;

  /**
   * User email address
   * 
   * Optional. Automatically normalized (lowercase, trimmed) before validation.
   * Must be a valid email format and not exceed 255 characters if provided.
   * 
   * @example "newemail@example.com"
   */
  @ApiPropertyOptional({
    description: 'User email address',
    example: 'newemail@example.com',
    maxLength: 255,
    format: 'email',
  })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.toLowerCase().trim() : value,
  )
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @IsString({ message: 'Email must be a string' })
  @MaxLength(255, { message: 'Email is too long' })
  email?: string;

  /**
   * User profile photo URL
   * 
   * Optional. URL or path to the user's profile photo.
   * Must not exceed 500 characters if provided.
   * 
   * @example "https://example.com/photo.jpg"
   */
  @ApiPropertyOptional({
    description: 'User profile photo URL',
    example: 'https://example.com/photo.jpg',
    maxLength: 500,
  })
  @IsOptional()
  @IsString({ message: 'Photo URL must be a string' })
  @MaxLength(500, { message: 'Photo URL is too long' })
  photoUrl?: string;
}

/**
 * Change Password DTO
 *
 * Data Transfer Object for changing password (authenticated user).
 * Requires current password and new password meeting strength rules.
 *
 * @example
 * ```typescript
 * const data: ChangePasswordDto = {
 *   currentPassword: 'OldPass123',
 *   newPassword: 'NewSecure456'
 * };
 * ```
 */
export class ChangePasswordDto {
  @ApiProperty({
    description: 'Current password (for verification)',
    example: 'OldPass123',
    minLength: 8,
    maxLength: 128,
  })
  @IsString({ message: 'Current password must be a string' })
  @MinLength(8, { message: 'Current password must be at least 8 characters long' })
  @MaxLength(128, { message: 'Current password is too long' })
  currentPassword!: string;

  @ApiProperty({
    description: 'New password. Must be at least 8 characters with uppercase, lowercase, and number',
    example: 'NewSecure456',
    minLength: 8,
    maxLength: 128,
  })
  @IsString({ message: 'New password must be a string' })
  @MinLength(8, { message: 'New password must be at least 8 characters long' })
  @MaxLength(128, { message: 'New password is too long' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message:
      'New password must contain at least one lowercase letter, one uppercase letter, and one number',
  })
  newPassword!: string;
}
