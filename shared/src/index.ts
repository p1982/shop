/**
 * Shared Library - Main Export File
 * 
 * This is the main entry point for the shared library.
 * Exports all types, utilities, middleware, and services that can be used
 * across both frontend and backend applications.
 * 
 * Usage:
 * ```typescript
 * // Import specific items
 * import { User, CreateUserDto, config } from '@shop/shared';
 * 
 * // Import all types
 * import * as Shared from '@shop/shared';
 * ```
 * 
 * Available exports:
 * - Types: User, Product, Category, DTOs, API types, etc.
 * - Utilities: config, shared functions
 * - Validation: Zod schemas
 * - Errors: Error message constants
 * - Middleware: Global exception filter
 * - I18n: Internationalization module and services
 */

// Shared utility functions
export * from './lib/shared';

// Type definitions (entities, DTOs, API types, common types)
export * from './lib/types';

// Validation schemas (Zod)
export * from './lib/validation';

// Error message constants
export * from './lib/errors';

// Global exception filter for NestJS
export * from './lib/global-exception.filter';

// Internationalization module and services
export * from './lib/i18n/i18n.module';
export * from './lib/i18n/i18n.service';
export * from './lib/i18n/i18n-helper';
export * from './lib/i18n/database-i18n-helper';

// Configuration utilities
export * from './lib/config';
