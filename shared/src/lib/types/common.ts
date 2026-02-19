/**
 * Common Utility Types
 * 
 * This file contains common TypeScript types used throughout the application.
 * These types provide consistency and type safety across all microservices and frontend.
 */

/**
 * Entity ID type
 * 
 * Can be either a string or number, depending on the database implementation.
 * 
 * @example
 * ```typescript
 * const userId: ID = 123;
 * const productId: ID = "abc-123";
 * ```
 */
export type ID = string | number;

/**
 * Timestamp type
 * 
 * Represents a date/time value, can be either a string (ISO format) or Date object.
 * 
 * @example
 * ```typescript
 * const createdAt: Timestamp = "2024-01-01T00:00:00Z";
 * const updatedAt: Timestamp = new Date();
 * ```
 */
export type Timestamp = string | Date;

/**
 * Sort order direction
 * 
 * Used for sorting operations in queries and API requests.
 * 
 * @example
 * ```typescript
 * const sortOrder: SortOrder = 'asc'; // Ascending
 * const sortOrder: SortOrder = 'desc'; // Descending
 * ```
 */
export type SortOrder = 'asc' | 'desc';

/**
 * Pagination parameters
 * 
 * Used for paginated API requests.
 * 
 * @property page - Page number (1-indexed)
 * @property limit - Number of items per page
 * @property sortBy - Field to sort by
 * @property sortOrder - Sort direction
 * 
 * @example
 * ```typescript
 * const params: PaginationParams = {
 *   page: 1,
 *   limit: 10,
 *   sortBy: 'createdAt',
 *   sortOrder: 'desc'
 * };
 * ```
 */
export type PaginationParams = {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: SortOrder;
};

/**
 * Product search and filter parameters
 * 
 * Extended pagination parameters with product-specific filters.
 * 
 * @property search - Search term (searches in title and description)
 * @property categoryId - Filter by category ID
 * @property sortBy - Sort field: 'title', 'price', 'createdAt', 'updatedAt'
 * 
 * @example
 * ```typescript
 * const searchParams: ProductSearchParams = {
 *   page: 1,
 *   limit: 20,
 *   search: 'laptop',
 *   categoryId: 5,
 *   sortBy: 'price',
 *   sortOrder: 'asc'
 * };
 * ```
 */
export type ProductSearchParams = {
  page?: number;
  limit?: number;
  search?: string; // Search in title and description
  categoryId?: number; // Filter by category
  sortBy?: 'title' | 'price' | 'createdAt' | 'updatedAt';
  sortOrder?: SortOrder;
};

/**
 * Paginated response wrapper
 * 
 * Standard format for paginated API responses.
 * 
 * @template T - Type of items in the data array
 * 
 * @property data - Array of items for the current page
 * @property total - Total number of items across all pages
 * @property page - Current page number
 * @property limit - Number of items per page
 * @property totalPages - Total number of pages
 * 
 * @example
 * ```typescript
 * const response: PaginatedResponse<ProductEntity> = {
 *   data: [product1, product2],
 *   total: 100,
 *   page: 1,
 *   limit: 10,
 *   totalPages: 10
 * };
 * ```
 */
export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

/**
 * Standard API response wrapper
 * 
 * Used for all API responses to ensure consistent structure.
 * 
 * @template T - Type of the response data
 * 
 * @property success - Whether the request was successful
 * @property data - Response data (optional)
 * @property message - Success or informational message (optional)
 * @property error - Error message (optional)
 * @property statusCode - HTTP status code (optional)
 * 
 * @example
 * ```typescript
 * // Success response
 * const response: ApiResponse<UserEntity> = {
 *   success: true,
 *   data: user,
 *   message: 'User retrieved successfully'
 * };
 * 
 * // Error response
 * const errorResponse: ApiResponse = {
 *   success: false,
 *   error: 'User not found',
 *   statusCode: 404
 * };
 * ```
 */
export type ApiResponse<T = unknown> = {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  statusCode?: number;
};

/**
 * API error structure
 * 
 * Standard format for API error responses.
 * 
 * @property message - Human-readable error message
 * @property statusCode - HTTP status code
 * @property error - Error type/code (optional)
 * @property details - Additional error details (optional)
 * 
 * @example
 * ```typescript
 * const error: ApiError = {
 *   message: 'Validation failed',
 *   statusCode: 400,
 *   error: 'VALIDATION_ERROR',
 *   details: {
 *     field: 'email',
 *     reason: 'Invalid email format'
 *   }
 * };
 * ```
 */
export type ApiError = {
  message: string;
  statusCode: number;
  error?: string;
  details?: Record<string, unknown>;
};

// Generic utility types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type NonNullable<T> = T extends null | undefined ? never : T;
