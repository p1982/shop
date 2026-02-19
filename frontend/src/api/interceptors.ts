import { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { sessionStorage } from '@/store/user/session-storage';

/**
 * Helper function to handle user logout
 * 
 * Performs logout operations:
 * - Clears user store state
 * - Redirects to sign-in page
 * 
 * Uses lazy import to avoid circular dependencies.
 * 
 * @private
 */
async function handleLogout() {
  // Lazy import to avoid circular dependency
  const { default: useUserStore } = await import('@/store/user/user-store');
  useUserStore.getState().logout();
  // Redirect to signin page
  if (typeof window !== 'undefined') {
    window.location.href = '/signin';
  }
}

/**
 * Sets up Axios interceptors for request/response handling
 * 
 * Configures automatic token injection and error handling for all API requests.
 * 
 * Request Interceptor:
 * - Automatically adds JWT access token from sessionStorage to Authorization header
 * 
 * Response Interceptor:
 * - Handles 401 Unauthorized errors (attempts token refresh, then logout)
 * - Extracts and formats error messages from various response formats
 * - Logs errors for debugging
 * 
 * @param apiInstance - Axios instance to configure interceptors for
 * 
 * @example
 * ```typescript
 * import axios from 'axios';
 * import { setupInterceptors } from './interceptors';
 * 
 * const apiInstance = axios.create({ baseURL: '/api' });
 * setupInterceptors(apiInstance);
 * ```
 */
export function setupInterceptors(apiInstance: AxiosInstance) {
  /**
   * Get current locale from URL
   * 
   * Extracts locale from window.location.pathname.
   * In next-intl, locale is always the first segment (e.g., /en/... or /uk/...)
   * 
   * @returns Current locale code ('en' or 'uk') or 'en' as default
   */
  function getCurrentLocale(): string {
    if (typeof window === 'undefined') {
      return 'en'; // Default for server-side
    }
    
    const pathname = window.location.pathname;
    // Extract locale from pathname (e.g., '/en/profile' -> 'en', '/uk/cart' -> 'uk')
    const localeMatch = pathname.match(/^\/(en|uk)(\/|$)/);
    return localeMatch ? localeMatch[1] : 'en';
  }

  /**
   * Request Interceptor
   * 
   * Automatically adds:
   * - Accept-Language header based on current frontend locale
   * - JWT access token from sessionStorage to Authorization header
   * 
   * This ensures backend receives the correct locale matching the frontend UI language.
   */
  apiInstance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    if (config.headers) {
      // Get current locale from URL and send it to backend
      // This ensures backend returns data in the same language as frontend UI
      const currentLocale = getCurrentLocale();
      config.headers['Accept-Language'] = currentLocale;
      
      // Add JWT token if available
      const token = sessionStorage.getAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  },
);

// Response interceptor: Handle errors and token refresh
apiInstance.interceptors.response.use(
  response => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Handle 401 Unauthorized - try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Lazy import to avoid circular dependency
        const { default: useUserStore } = await import('@/store/user/user-store');
        const refreshToken = useUserStore.getState().refreshToken;
        if (!refreshToken) {
          // No refresh token, redirect to login
          await handleLogout();
          return Promise.reject(error);
        }

        // Try to refresh the access token
        const { default: authService } = await import('@/api/auth-service');
        const newTokens = await authService.refreshToken(refreshToken);
        
        if (newTokens && newTokens.accessToken && newTokens.refreshToken) {
          // Update tokens in storage
          sessionStorage.setAccessToken(newTokens.accessToken);
          useUserStore.getState().setRefreshToken(newTokens.refreshToken);
          
          // Retry original request with new access token
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`;
          }
          return apiInstance(originalRequest);
        }

        // If refresh fails, logout
        await handleLogout();
        return Promise.reject(error);
      } catch (refreshError) {
        await handleLogout();
        return Promise.reject(refreshError);
      }
    }

    // Handle other errors
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;

      // Extract error message from various possible formats
      let errorMessage = `Request failed with status ${status}`;
      
      if (data && typeof data === 'object') {
        const dataObj = data as Record<string, unknown>;
        // Try different possible error message fields
        errorMessage =
          (dataObj.message as string) ||
          (dataObj.error as string) ||
          (dataObj.errorMessage as string) ||
          (typeof dataObj.statusCode === 'number' && dataObj.message
            ? (dataObj.message as string)
            : null) ||
          errorMessage;
      } else if (typeof data === 'string') {
        errorMessage = data;
      }

      // Skip logging 404 errors for favorites endpoint (not yet implemented in API Gateway)
      const isFavoritesEndpoint = originalRequest?.url?.includes('/favorites');
      const shouldSkipLogging = status === 404 && isFavoritesEndpoint;

      // Log error for debugging with full context (skip 404 for favorites)
      if (!shouldSkipLogging) {
        console.error('API Error:', {
          status,
          message: errorMessage,
          url: originalRequest?.url,
          method: originalRequest?.method,
          data: data && typeof data === 'object' ? data : undefined,
        });
      }

      // You can add more specific error handling here
      // For example, show toast notifications, etc.
    } else if (error.request) {
      // Request was made but no response received (network error, timeout, etc.)
      const fullUrl = originalRequest?.baseURL 
        ? `${originalRequest.baseURL}${originalRequest.url || ''}`
        : originalRequest?.url || 'unknown';
      
      console.error('API Network Error:', {
        message: 'No response received from server',
        url: fullUrl,
        method: originalRequest?.method || 'unknown',
        baseURL: originalRequest?.baseURL,
        endpoint: originalRequest?.url,
        possibleCauses: [
          'API Gateway is not running',
          'CORS configuration issue',
          'Network connectivity problem',
          'Request timeout',
          'Server is down or unreachable',
        ],
        troubleshooting: [
          'Check if API Gateway is running on http://localhost:4200',
          'Verify NEXT_PUBLIC_BASE_URL in .env.local',
          'Check browser console for CORS errors',
          'Verify network connectivity',
        ],
      });
    } else {
      // Error setting up the request
      console.error('API Request Setup Error:', {
        message: error.message || 'Unknown error',
        url: originalRequest?.url,
      });
    }

    return Promise.reject(error);
  },
  );
}
