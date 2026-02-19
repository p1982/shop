import axios from 'axios';
import { setupInterceptors } from './interceptors';
import { config } from '@shop/shared';

/**
 * API Base URL
 * 
 * Gets the API base URL from environment variables.
 * Defaults to localhost:4200/api if not configured.
 */
const URL = config<string>('NEXT_PUBLIC_BASE_URL', 'http://localhost:4200/api');

// Log API configuration in development mode
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  console.log('API Configuration:', {
    baseURL: URL,
    envVar: process.env.NEXT_PUBLIC_BASE_URL || 'not set (using default)',
  });
}

/**
 * Axios API Instance
 * 
 * Pre-configured Axios instance for making HTTP requests to the API Gateway.
 * 
 * Features:
 * - Base URL configured from environment variables
 * - Credentials enabled for cookie-based authentication
 * - Request/response interceptors for token management and error handling
 * 
 * All API services should use this instance.
 * 
 * @example
 * ```typescript
 * import apiInstance from '@/api';
 * 
 * // Use in API services
 * const response = await apiInstance.get('/products');
 * ```
 */
const apiInstance = axios.create({
  baseURL: URL,
  withCredentials: true, // Enable cookies for authentication
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
    // Accept-Language will be set dynamically in interceptor based on current locale
  },
});

// Setup interceptors after creating the instance
// This adds automatic token injection and error handling
setupInterceptors(apiInstance);

export default apiInstance;
