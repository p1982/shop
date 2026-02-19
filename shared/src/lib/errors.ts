import { HttpStatus } from '@nestjs/common';

/**
 * Interface defining the structure of error information
 * Contains HTTP status code, user-friendly message, and error type
 */
export interface ErrorInfo {
  status: HttpStatus;
  message: string;
  error: string;
}

/**
 * Centralized error messages configuration
 * Contains all possible error types with their corresponding HTTP status codes and messages
 * Used across all microservices for consistent error handling
 */
export const ERROR_MESSAGES = {
  USER_ALREADY_EXISTS: {
    status: HttpStatus.CONFLICT,
    message: 'User already exists',
    error: 'Conflict',
  },
  INVALID_CREDENTIALS: {
    status: HttpStatus.UNAUTHORIZED,
    message: 'Invalid credentials',
    error: 'Unauthorized',
  },
  VALIDATION_FAILED: {
    status: HttpStatus.BAD_REQUEST,
    message: 'Validation failed',
    error: 'Bad Request',
  },
  USER_NOT_FOUND: {
    status: HttpStatus.NOT_FOUND,
    message: 'User not found',
    error: 'Not Found',
  },
  TOKEN_EXPIRED: {
    status: HttpStatus.UNAUTHORIZED,
    message: 'Token expired',
    error: 'Unauthorized',
  },
  INVALID_TOKEN: {
    status: HttpStatus.UNAUTHORIZED,
    message: 'Invalid token',
    error: 'Unauthorized',
  },
  INTERNAL_SERVER_ERROR: {
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'Internal server error',
    error: 'Internal Server Error',
  },
  SERVICE_UNAVAILABLE: {
    status: HttpStatus.SERVICE_UNAVAILABLE,
    message: 'Service temporarily unavailable',
    error: 'Service Unavailable',
  },
  PRODUCT_NOT_FOUND: {
    status: HttpStatus.NOT_FOUND,
    message: 'Product not found',
    error: 'Not Found',
  },
  CATEGORY_NOT_FOUND: {
    status: HttpStatus.NOT_FOUND,
    message: 'Category not found',
    error: 'Not Found',
  },
  INSUFFICIENT_PERMISSIONS: {
    status: HttpStatus.FORBIDDEN,
    message: 'Insufficient permissions',
    error: 'Forbidden',
  },
  ACCOUNT_DISABLED: {
    status: HttpStatus.FORBIDDEN,
    message: 'Account is disabled',
    error: 'Forbidden',
  },
  INVALID_QUANTITY: {
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid quantity',
    error: 'Bad Request',
  },
  CART_ITEM_NOT_FOUND: {
    status: HttpStatus.NOT_FOUND,
    message: 'Cart item not found',
    error: 'Not Found',
  },
  FAVORITE_ALREADY_EXISTS: {
    status: HttpStatus.CONFLICT,
    message: 'Favorite already exists',
    error: 'Conflict',
  },
  FAVORITE_NOT_FOUND: {
    status: HttpStatus.NOT_FOUND,
    message: 'Favorite not found',
    error: 'Not Found',
  },
  INVALID_PRODUCT_DATA: {
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid product data',
    error: 'Bad Request',
  },
  CITY_NOT_FOUND: {
    status: HttpStatus.NOT_FOUND,
    message: 'City not found',
    error: 'Not Found',
  },
  ADDRESS_NOT_FOUND: {
    status: HttpStatus.NOT_FOUND,
    message: 'Address not found',
    error: 'Not Found',
  },
  ADDRESS_ACCESS_DENIED: {
    status: HttpStatus.FORBIDDEN,
    message: 'Access denied to this address',
    error: 'Forbidden',
  },
  CART_EMPTY: {
    status: HttpStatus.BAD_REQUEST,
    message: 'Cart is empty',
    error: 'Bad Request',
  },
} as const;

/**
 * Determines error type based on error message content
 * Used by global exception filter to map generic error messages to specific error types
 *
 * @param message - The error message to analyze
 * @returns ErrorInfo object if match found, null otherwise
 */
export const getErrorByMessage = (message: string): ErrorInfo | null => {
  // Check for specific error messages
  if (message.includes('User already exists')) {
    return ERROR_MESSAGES.USER_ALREADY_EXISTS;
  }

  if (message.includes('Invalid credentials')) {
    return ERROR_MESSAGES.INVALID_CREDENTIALS;
  }

  if (message.includes('Validation failed')) {
    return ERROR_MESSAGES.VALIDATION_FAILED;
  }

  if (message.includes('User not found')) {
    return ERROR_MESSAGES.USER_NOT_FOUND;
  }

  if (message.includes('Token expired')) {
    return ERROR_MESSAGES.TOKEN_EXPIRED;
  }

  if (message.includes('Invalid token')) {
    return ERROR_MESSAGES.INVALID_TOKEN;
  }

  if (message.includes('Product not found')) {
    return ERROR_MESSAGES.PRODUCT_NOT_FOUND;
  }

  if (message.includes('Category not found')) {
    return ERROR_MESSAGES.CATEGORY_NOT_FOUND;
  }

  if (message.includes('Insufficient permissions')) {
    return ERROR_MESSAGES.INSUFFICIENT_PERMISSIONS;
  }

  if (message.includes('Account is disabled')) {
    return ERROR_MESSAGES.ACCOUNT_DISABLED;
  }

  if (message.includes('Invalid quantity')) {
    return ERROR_MESSAGES.INVALID_QUANTITY;
  }

  if (message.includes('Cart item not found')) {
    return ERROR_MESSAGES.CART_ITEM_NOT_FOUND;
  }

  if (message.includes('Favorite already exists')) {
    return ERROR_MESSAGES.FAVORITE_ALREADY_EXISTS;
  }

  if (message.includes('Favorite not found')) {
    return ERROR_MESSAGES.FAVORITE_NOT_FOUND;
  }

  if (message.includes('Invalid product data')) {
    return ERROR_MESSAGES.INVALID_PRODUCT_DATA;
  }

  if (message.includes('City not found')) {
    return ERROR_MESSAGES.CITY_NOT_FOUND;
  }

  if (message.includes('Address not found')) {
    return ERROR_MESSAGES.ADDRESS_NOT_FOUND;
  }

  if (message.includes('Access denied to this address')) {
    return ERROR_MESSAGES.ADDRESS_ACCESS_DENIED;
  }

  if (message.includes('Cart is empty')) {
    return ERROR_MESSAGES.CART_EMPTY;
  }

  return null;
};

/**
 * Creates a properly formatted RpcException object for microservices
 * Used in microservice controllers to throw standardized errors
 *
 * @param errorType - The error type key from ERROR_MESSAGES
 * @param lang - Optional language code for localization (default: 'en')
 * @param i18nService - Optional I18nService instance for translation
 * @returns Object with status, message, and error fields for RpcException
 */
export const createRpcException = (
  errorType: keyof typeof ERROR_MESSAGES,
  lang?: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  i18nService?: { translateError: (code: string, lang?: string) => Promise<string> },
) => {
  const errorInfo = ERROR_MESSAGES[errorType];
  
  // For RPC exceptions, we return the default message
  // Localization will be handled by the API Gateway's GlobalExceptionFilter
  // This keeps microservices language-agnostic
  return {
    status: errorInfo.status,
    message: errorInfo.message,
    error: errorInfo.error,
    lang, // Include language for API Gateway to use
  };
};

/**
 * Creates a properly formatted HttpException object for HTTP controllers
 * Used in HTTP controllers to throw standardized errors
 *
 * @param errorType - The error type key from ERROR_MESSAGES
 * @param lang - Optional language code for localization (default: 'en')
 * @param i18nService - Optional I18nService instance for translation
 * @returns Object with statusCode, message, and error fields for HttpException
 */
export const createHttpException = async (
  errorType: keyof typeof ERROR_MESSAGES,
  lang?: string,
  i18nService?: { translateError: (code: string, lang?: string) => Promise<string> },
) => {
  const errorInfo = ERROR_MESSAGES[errorType];
  
  // Try to get localized message if i18n service is provided
  let message: string = errorInfo.message;
  if (i18nService && lang) {
    try {
      const translatedMessage = await i18nService.translateError(errorType, lang);
      message = translatedMessage;
    } catch {
      // Fallback to default message if translation fails
      message = errorInfo.message;
    }
  }
  
  return {
    statusCode: errorInfo.status,
    message,
    error: errorInfo.error,
  };
};
