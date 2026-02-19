import { ApiResponse, ApiError } from './common';
import { UserLoginResponse, User } from './user';
import { ProductEntity } from './entities';

/**
 * API Endpoint Interface
 * 
 * Defines the structure of an API endpoint configuration.
 * 
 * @property method - HTTP method
 * @property path - Endpoint path
 * @property description - Optional endpoint description
 */
export interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  description?: string;
}

/**
 * API Configuration Interface
 * 
 * Defines configuration options for API clients.
 * 
 * @property baseUrl - Base URL for all API requests
 * @property timeout - Request timeout in milliseconds
 * @property retries - Number of retry attempts on failure
 * @property headers - Optional default headers
 */
export interface ApiConfig {
  baseUrl: string;
  timeout: number;
  retries: number;
  headers?: Record<string, string>;
}

/**
 * API Request Interface
 * 
 * Generic structure for API requests with optional body, params, query, and headers.
 * 
 * @template T - Type of the request body
 * 
 * @property body - Request body data
 * @property params - URL path parameters
 * @property query - URL query parameters
 * @property headers - HTTP headers
 */
export interface ApiRequest<T = unknown> {
  body?: T;
  params?: Record<string, string>;
  query?: Record<string, string>;
  headers?: Record<string, string>;
}

/**
 * API Request with Authentication
 * 
 * Extends ApiRequest with authentication token.
 * 
 * @template T - Type of the request body
 * 
 * @property token - JWT authentication token
 */
export interface ApiRequestWithAuth<T = unknown> extends ApiRequest<T> {
  token: string;
}

/**
 * Validation Error Interface
 * 
 * Represents a single field validation error.
 * 
 * @property field - Field name that failed validation
 * @property message - Human-readable error message
 * @property value - Optional value that failed validation
 */
export interface ValidationError {
  field: string;
  message: string;
  value?: unknown;
}

/**
 * API Validation Error Interface
 * 
 * Extends ApiError with validation error details.
 * Used when request validation fails (e.g., invalid DTO).
 * 
 * @property validationErrors - Array of field-specific validation errors
 */
export interface ApiValidationError extends ApiError {
  validationErrors: ValidationError[];
}

// ============================================================================
// HTTP Endpoints
// ============================================================================

export enum ENDPOINTS {
  // Health
  HEALTH = '/',
  
  // Auth
  AUTH_SIGNUP = '/auth/signup',
  AUTH_SIGNIN = '/auth/signin',
  AUTH_PROFILE = '/auth/profile',
  AUTH_PROFILE_PHOTO = '/auth/profile/photo',
  AUTH_UPDATE_PROFILE = '/auth/profile/update',
  AUTH_CHANGE_PASSWORD = '/auth/change-password',
  AUTH_REFRESH = '/auth/refresh',
  AUTH_FORGOT_PASSWORD = '/auth/forgot-password',
  AUTH_RESET_PASSWORD = '/auth/reset-password',
  AUTH_LOGOUT = '/auth/logout',
  
  // Products
  PRODUCTS = '/products',
  PRODUCT_BY_ID = '/products/:id',
  
  // Categories
  CATEGORIES = '/categories',
  CATEGORY_BY_ID = '/categories/:id',
  // Cart
  CART = '/cart',
  CART_ADD_ITEM = '/cart/items',
  CART_UPDATE_ITEM = '/cart/items/:itemId',
  CART_REMOVE_ITEM = '/cart/items/:itemId/remove',
  CART_CLEAR = '/cart/clear',
  
  // Orders
  ORDER_CONFIRM = '/orders/confirm',
  
  // Cities
  CITIES = '/cities',
  CITY_BY_ID = '/cities/:id',
  CITY_CREATE = '/cities/create', // POST endpoint for creating new cities
  
  // Addresses
  ADDRESSES = '/addresses',
  ADDRESS_BY_ID = '/addresses/:id',
  ADDRESSES_BY_USER = '/addresses/user/:userId',
  
  // Favorites
  FAVORITES = '/favorites',
  FAVORITE_ADD = '/favorites/:productId',
  FAVORITE_REMOVE = '/favorites/:productId/remove',
  FAVORITE_CHECK = '/favorites/:productId/check',
}

// ============================================================================
// RPC Message Patterns (Microservices)
// ============================================================================

/**
 * User Auth Service Message Patterns
 */
export enum AuthMessagePatterns {
  SIGNUP = 'auth.signup',
  SIGNIN = 'auth.signin',
  PROFILE = 'auth.profile',
  UPDATE_PROFILE = 'auth.updateProfile',
}

/**
 * Category Service Message Patterns
 */
export enum CategoryMessagePatterns {
  FIND_BY_NAME = 'category.findByName',
  FIND_ALL = 'category.findAll',
  GET_PRODUCTS = 'category.getProducts',
  GET_PRODUCT = 'category.getProduct',
}

/**
 * Product Service Message Patterns
 */
export enum ProductMessagePatterns {
  FIND_BY_ID = 'product.findById',
  FIND_ALL = 'product.findAll',
  FIND_BY_CATEGORY_ID = 'product.findByCategoryId',
  CREATE = 'product.create',
  FIND_WITH_PAGINATION = 'product.findWithPagination',
  SEARCH = 'product.search',
}

/**
 * Cart Service Message Patterns
 */
export enum CartMessagePatterns {
  GET = 'cart.get',
  ADD_ITEM = 'cart.addItem',
  UPDATE_ITEM_QUANTITY = 'cart.updateItemQuantity',
  REMOVE_ITEM = 'cart.removeItem',
  CLEAR = 'cart.clear',
}

/**
 * Favorite Service Message Patterns
 */
export enum FavoriteMessagePatterns {
  GET_USER_FAVORITES = 'favorite.getUserFavorites',
  ADD = 'favorite.add',
  REMOVE = 'favorite.remove',
  IS_FAVORITE = 'favorite.isFavorite',
}

/**
 * City Service Message Patterns
 */
export enum CityMessagePatterns {
  FIND_ALL = 'city.findAll',
  FIND_BY_ID = 'city.findById',
  CREATE = 'city.create',
}

/**
 * Address Service Message Patterns
 */
export enum AddressMessagePatterns {
  CREATE = 'address.create',
  FIND_BY_USER_ID = 'address.findByUserId',
  FIND_BY_ID = 'address.findById',
}

// ============================================================================
// Request Types
// ============================================================================

/**
 * Auth Request Types
 */
export interface AuthSignupRequest {
  body: {
    email: string;
    password: string;
    name: string;
    role?: 'admin' | 'customer' | 'seller';
  };
}

export interface AuthSigninRequest {
  body: {
    email: string;
    password: string;
  };
}

export interface AuthProfileRequest {
  token?: string;
  accessToken?: string;
  refreshToken?: string;
}

/**
 * Product Request Types
 */
export interface ProductFindByIdRequest {
  id: number;
}

export interface ProductFindByCategoryRequest {
  categoryId: number;
}

export interface ProductCreateRequest {
  title: string;
  description?: string;
  price: number;
  categoryId: number;
}

export interface ProductSearchRequest {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: number;
  sortBy?: 'title' | 'price' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

export interface ProductPaginationRequest {
  skip?: number;
  take?: number;
}

/**
 * Category Request Types
 */
export interface CategoryFindByNameRequest {
  title: string;
}

/**
 * Cart Request Types
 */
export interface CartGetRequest {
  userId: number;
}

export interface CartAddItemRequest {
  userId: number;
  productId: number;
  quantity?: number;
}

export interface CartUpdateItemRequest {
  userId: number;
  itemId: number;
  quantity: number;
}

export interface CartRemoveItemRequest {
  userId: number;
  itemId: number;
}

export interface CartClearRequest {
  userId: number;
}

/**
 * Favorite Request Types
 */
export interface FavoriteGetUserFavoritesRequest {
  userId: number;
}

export interface FavoriteAddRequest {
  userId: number;
  productId: number;
}

export interface FavoriteRemoveRequest {
  userId: number;
  productId: number;
}

export interface FavoriteCheckRequest {
  userId: number;
  productId: number;
}

/**
 * City Request Types
 */
export interface CityFindByIdRequest {
  id: number;
}

export interface CityCreateRequest {
  name: string;
  nameEn?: string | null;
  region?: string | null;
  postalCode?: string | null;
}

/**
 * Address Request Types
 */
export interface AddressCreateRequest {
  userId: number;
  cityId: number;
  street: string;
  building: string;
  apartment?: string | null;
  postalCode?: string | null;
  label?: string | null;
  isDefault?: boolean;
}

export interface AddressFindByUserIdRequest {
  userId: number;
}

export interface AddressFindByIdRequest {
  id: number;
  userId: number;
}

// ============================================================================
// Response Types
// ============================================================================

/**
 * Health Check Response
 */
export interface HealthStatusResponse {
  message: string;
  status: string;
  timestamp: string;
}

/**
 * Auth Response Types
 */
export type AuthSignupResponse = UserLoginResponse;
export type AuthSigninResponse = UserLoginResponse;
export type AuthProfileResponse = User;

/**
 * Product Response Types
 * Note: ProductResponse and ProductsResponse are exported from './product'
 * to avoid duplicate exports
 */
export type ProductSearchResponse = ApiResponse<{
  data: ProductEntity[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  search: string;
  categoryId: number;
  priceFrom: number;
  priceTo: number;
}>;

/**
 * Category Response Types
 */
// Note: CategoryResponse and CategoriesResponse are exported from './category'
// to avoid duplicate exports

/**
 * Cart Entity Interface
 */
export interface CartEntity {
  id: number;
  userId: number;
  items: CartItemEntity[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItemEntity {
  id: number;
  cartId: number;
  productId: number;
  quantity: number;
  product?: ProductEntity;
  createdAt: Date;
  updatedAt: Date;
}

export type CartResponse = ApiResponse<CartEntity>;
export type CartItemResponse = ApiResponse<CartItemEntity>;

/**
 * Favorite Entity Interface
 */
export interface FavoriteEntity {
  id: number;
  userId: number;
  productId: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Favorite Response Types
 */
export type FavoritesResponse = ApiResponse<FavoriteEntity[]>;
export type FavoriteResponse = ApiResponse<FavoriteEntity>;
export type FavoriteCheckResponse = ApiResponse<boolean>;

/**
 * City Response Types
 * 
 * NOTE: These types are exported from './city' to avoid duplication.
 * Import from './city' or './index' instead of this file.
 */
// Removed duplicate exports - use CitiesResponse and CityResponse from './city'

/**
 * Address Response Types
 * 
 * NOTE: These types are exported from './address' to avoid duplication.
 * Import from './address' or './index' instead of this file.
 */
// Removed duplicate exports - use AddressesResponse and AddressResponse from './address'

// ============================================================================
// Error Response Types
// ============================================================================

export type ValidationErrorResponse = ApiResponse<ApiValidationError>;

// ============================================================================
// Microservice Service Names
// ============================================================================

export enum MicroserviceNames {
  USER_AUTH_SERVICE = 'USER_AUTH_SERVICE',
  CATEGORY_SERVICE = 'CATEGORY_SERVICE',
}

// ============================================================================
// Type Guards and Utilities
// ============================================================================

/**
 * Type guard to check if response is an error
 */
export function isApiError(response: ApiResponse<unknown>): response is ApiResponse<ApiError> {
  return !response.success || !!response.error;
}

/**
 * Type guard to check if response has validation errors
 */
export function isValidationError(response: ApiResponse<unknown>): response is ValidationErrorResponse {
  if (!isApiError(response)) {
    return false;
  }
  const error = response.error;
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  // At this point, TypeScript knows error is an object and not null
  return 'validationErrors' in (error as Record<string, unknown>);
}
