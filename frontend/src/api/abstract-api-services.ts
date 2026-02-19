import { AxiosInstance } from 'axios';

/**
 * Abstract API Services Base Class
 * 
 * Provides a base class for all API service implementations.
 * Handles HTTP requests (GET, POST, PUT, DELETE) with proper error handling
 * and response transformation.
 * 
 * All API services should extend this class to maintain consistency
 * across the application.
 * 
 * @example
 * ```typescript
 * class MyService extends ApiServices {
 *   constructor() {
 *     super(apiInstance);
 *   }
 * 
 *   async getData(): Promise<MyData> {
 *     return this.get('/api/data');
 *   }
 * }
 * ```
 */
abstract class ApiServices {
  /**
   * Axios instance for making HTTP requests
   * 
   * Configured with base URL, interceptors, and authentication headers.
   */
  protected apiClient: AxiosInstance;

  /**
   * Creates an instance of ApiServices
   * 
   * @param apiClient - Configured Axios instance for HTTP requests
   */
  constructor(apiClient: AxiosInstance) {
    this.apiClient = apiClient;
  }

  /**
   * Performs a GET request
   * 
   * @template T - Response type
   * @param endpoint - API endpoint path (relative to base URL)
   * @param options - Optional request configuration (query params, headers)
   * @returns Promise resolving to response data of type T
   * 
   * @example
   * ```typescript
   * const products = await this.get<ProductResponse>('/products', {
   *   params: { page: 1, limit: 10 }
   * });
   * ```
   */
  async get<T>(
    endpoint: string,
    options?: {
      params?: Record<string, unknown>;
      headers?: Record<string, string>;
    },
  ): Promise<T> {
    const response = await this.apiClient.get(endpoint, options);
    return response.data;
  }

  /**
   * Performs a POST request
   * 
   * @template T - Response type
   * @param endpoint - API endpoint path (relative to base URL)
   * @param data - Request body data
   * @returns Promise resolving to response data of type T
   * 
   * @example
   * ```typescript
   * const user = await this.post<UserResponse>('/auth/signup', {
   *   email: 'user@example.com',
   *   password: 'SecurePass123'
   * });
   * ```
   */
  async post<T>(endpoint: string, data: unknown): Promise<T> {
    const response = await this.apiClient.post(endpoint, data);
    return response.data;
  }

  /**
   * Performs a PUT request
   * 
   * @template T - Response type
   * @param endpoint - API endpoint path (relative to base URL)
   * @param data - Request body data
   * @returns Promise resolving to response data of type T
   * 
   * @example
   * ```typescript
   * const updated = await this.put<UpdateResponse>('/products/1', {
   *   title: 'New Title'
   * });
   * ```
   */
  async put<T>(endpoint: string, data: unknown): Promise<T> {
    const response = await this.apiClient.put(endpoint, data);
    return response.data;
  }

  /**
   * Performs a DELETE request
   * 
   * @template T - Response type
   * @param endpoint - API endpoint path (relative to base URL)
   * @returns Promise resolving to response data of type T
   * 
   * @example
   * ```typescript
   * await this.delete('/products/1');
   * ```
   */
  async delete<T>(endpoint: string): Promise<T> {
    const response = await this.apiClient.delete(endpoint);
    return response.data;
  }
}

export default ApiServices;
