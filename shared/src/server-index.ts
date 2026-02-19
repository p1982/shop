/**
 * Shared Library - Server-Only Exports
 * 
 * This entry point is for backend services (NestJS, microservices, etc.).
 * 
 * ⚠️ **IMPORTANT**: These modules rely on Node.js APIs and must NOT be imported
 * in browser code (frontend). Use `@shop/shared` for frontend imports.
 * 
 * Available exports:
 * - Database connection utilities
 * - Server-side entities (Favorite.entity)
 * - Global exception filter
 * - Configuration utilities
 * - Logging middleware
 * - Error message constants
 * 
 * Usage:
 * ```typescript
 * // In backend services only
 * import { AppDataSource, LoggingMiddleware } from '@shop/shared/server-index';
 * ```
 */

// Database connection and configuration
export * from './database/connection';

// Server-side entity definitions
export * from './lib/entities/Favorite.entity';

// Global exception filter for NestJS
export * from './lib/global-exception.filter';

// Configuration utilities
export * from './lib/config';

// HTTP logging middleware
export * from './lib/logging.middleware';

// Error message constants
export * from './lib/errors';

// DTOs with Swagger decorators (server-only)
export * from './lib/types/dtos';
