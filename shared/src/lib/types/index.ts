/**
 * Shared Types - Main Export File
 * 
 * Central export point for all TypeScript types used across the monorepo.
 * 
 * This file re-exports all type definitions from individual type files:
 * - api.ts - API endpoints, request/response types, error handling
 * - common.ts - Common utility types (ID, Timestamp, Pagination, etc.)
 * - user.ts - User-related types and authentication types
 * - category.ts - Category-related types
 * - product.ts - Product-related types
 * - city.ts - City-related types
 * - address.ts - Address-related types
 * - entities.ts - Database entity interfaces
 * - dtos.ts - Data Transfer Objects with validation decorators
 * 
 * Usage:
 * ```typescript
 * // Import specific types
 * import { User, ProductEntity, CreateUserDto } from '@shop/shared';
 * 
 * // Import from types directly
 * import { User } from '@shop/shared/lib/types/user';
 * ```
 */

// API-related types (endpoints, requests, responses, errors)
export * from './api';

// Common utility types (ID, Timestamp, Pagination, ApiResponse, etc.)
export * from './common';

// User-related types (User, UserLoginResponse, OAuth types)
export * from './user';

// Category-related types
export * from './category';

// Product-related types
export * from './product';

// City-related types
export * from './city';

// Address-related types
export * from './address';

// Database entity interfaces (BaseEntity, UserEntity, ProductEntity, etc.)
export * from './entities';

// Data Transfer Objects with validation decorators (CreateUserDto, LoginDto, etc.)
// NOTE: DTOs are exported only for backend use. Frontend should use type aliases from user.ts
// To import DTOs with decorators, use '@shop/shared/server-index' instead
// export * from './dtos'; // Commented out to prevent Next.js from bundling NestJS dependencies
