import { HttpStatus } from '@nestjs/common';
import {
  ERROR_MESSAGES,
  getErrorByMessage,
  createRpcException,
  createHttpException,
} from './errors';

describe('Errors', () => {
  describe('ERROR_MESSAGES', () => {
    it('should contain all required error types', () => {
      expect(ERROR_MESSAGES).toHaveProperty('USER_ALREADY_EXISTS');
      expect(ERROR_MESSAGES).toHaveProperty('INVALID_CREDENTIALS');
      expect(ERROR_MESSAGES).toHaveProperty('VALIDATION_FAILED');
      expect(ERROR_MESSAGES).toHaveProperty('USER_NOT_FOUND');
      expect(ERROR_MESSAGES).toHaveProperty('TOKEN_EXPIRED');
      expect(ERROR_MESSAGES).toHaveProperty('INVALID_TOKEN');
      expect(ERROR_MESSAGES).toHaveProperty('INTERNAL_SERVER_ERROR');
      expect(ERROR_MESSAGES).toHaveProperty('SERVICE_UNAVAILABLE');
      expect(ERROR_MESSAGES).toHaveProperty('PRODUCT_NOT_FOUND');
      expect(ERROR_MESSAGES).toHaveProperty('CATEGORY_NOT_FOUND');
      expect(ERROR_MESSAGES).toHaveProperty('INSUFFICIENT_PERMISSIONS');
    });

    it('should have correct structure for each error type', () => {
      Object.values(ERROR_MESSAGES).forEach(errorInfo => {
        expect(errorInfo).toHaveProperty('status');
        expect(errorInfo).toHaveProperty('message');
        expect(errorInfo).toHaveProperty('error');
        expect(typeof errorInfo.status).toBe('number');
        expect(typeof errorInfo.message).toBe('string');
        expect(typeof errorInfo.error).toBe('string');
      });
    });

    it('should have correct HTTP status codes', () => {
      expect(ERROR_MESSAGES.USER_ALREADY_EXISTS.status).toBe(
        HttpStatus.CONFLICT,
      );
      expect(ERROR_MESSAGES.INVALID_CREDENTIALS.status).toBe(
        HttpStatus.UNAUTHORIZED,
      );
      expect(ERROR_MESSAGES.VALIDATION_FAILED.status).toBe(
        HttpStatus.BAD_REQUEST,
      );
      expect(ERROR_MESSAGES.USER_NOT_FOUND.status).toBe(HttpStatus.NOT_FOUND);
      expect(ERROR_MESSAGES.TOKEN_EXPIRED.status).toBe(HttpStatus.UNAUTHORIZED);
      expect(ERROR_MESSAGES.INVALID_TOKEN.status).toBe(HttpStatus.UNAUTHORIZED);
      expect(ERROR_MESSAGES.INTERNAL_SERVER_ERROR.status).toBe(
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
      expect(ERROR_MESSAGES.SERVICE_UNAVAILABLE.status).toBe(
        HttpStatus.SERVICE_UNAVAILABLE,
      );
      expect(ERROR_MESSAGES.PRODUCT_NOT_FOUND.status).toBe(
        HttpStatus.NOT_FOUND,
      );
      expect(ERROR_MESSAGES.CATEGORY_NOT_FOUND.status).toBe(
        HttpStatus.NOT_FOUND,
      );
      expect(ERROR_MESSAGES.INSUFFICIENT_PERMISSIONS.status).toBe(
        HttpStatus.FORBIDDEN,
      );
    });
  });

  describe('getErrorByMessage', () => {
    it('should return correct error info for USER_ALREADY_EXISTS', () => {
      const result = getErrorByMessage('User already exists');
      expect(result).toEqual(ERROR_MESSAGES.USER_ALREADY_EXISTS);
    });

    it('should return correct error info for INVALID_CREDENTIALS', () => {
      const result = getErrorByMessage('Invalid credentials');
      expect(result).toEqual(ERROR_MESSAGES.INVALID_CREDENTIALS);
    });

    it('should return correct error info for VALIDATION_FAILED', () => {
      const result = getErrorByMessage('Validation failed');
      expect(result).toEqual(ERROR_MESSAGES.VALIDATION_FAILED);
    });

    it('should return correct error info for USER_NOT_FOUND', () => {
      const result = getErrorByMessage('User not found');
      expect(result).toEqual(ERROR_MESSAGES.USER_NOT_FOUND);
    });

    it('should return correct error info for TOKEN_EXPIRED', () => {
      const result = getErrorByMessage('Token expired');
      expect(result).toEqual(ERROR_MESSAGES.TOKEN_EXPIRED);
    });

    it('should return correct error info for INVALID_TOKEN', () => {
      const result = getErrorByMessage('Invalid token');
      expect(result).toEqual(ERROR_MESSAGES.INVALID_TOKEN);
    });

    it('should return correct error info for PRODUCT_NOT_FOUND', () => {
      const result = getErrorByMessage('Product not found');
      expect(result).toEqual(ERROR_MESSAGES.PRODUCT_NOT_FOUND);
    });

    it('should return correct error info for CATEGORY_NOT_FOUND', () => {
      const result = getErrorByMessage('Category not found');
      expect(result).toEqual(ERROR_MESSAGES.CATEGORY_NOT_FOUND);
    });

    it('should return correct error info for INSUFFICIENT_PERMISSIONS', () => {
      const result = getErrorByMessage('Insufficient permissions');
      expect(result).toEqual(ERROR_MESSAGES.INSUFFICIENT_PERMISSIONS);
    });

    it('should return null for unknown error messages', () => {
      const result = getErrorByMessage('Unknown error message');
      expect(result).toBeNull();
    });

    it('should return null for empty message', () => {
      const result = getErrorByMessage('');
      expect(result).toBeNull();
    });

    it('should handle partial matches correctly', () => {
      const result = getErrorByMessage(
        'Some text User already exists more text',
      );
      expect(result).toEqual(ERROR_MESSAGES.USER_ALREADY_EXISTS);
    });
  });

  describe('createRpcException', () => {
    it('should create correct RpcException object for USER_ALREADY_EXISTS', () => {
      const result = createRpcException('USER_ALREADY_EXISTS');
      expect(result).toEqual({
        status: HttpStatus.CONFLICT,
        message: 'User already exists',
        error: 'Conflict',
      });
    });

    it('should create correct RpcException object for INVALID_CREDENTIALS', () => {
      const result = createRpcException('INVALID_CREDENTIALS');
      expect(result).toEqual({
        status: HttpStatus.UNAUTHORIZED,
        message: 'Invalid credentials',
        error: 'Unauthorized',
      });
    });

    it('should create correct RpcException object for all error types', () => {
      Object.keys(ERROR_MESSAGES).forEach(errorType => {
        const result = createRpcException(
          errorType as keyof typeof ERROR_MESSAGES,
        );
        const expectedError =
          ERROR_MESSAGES[errorType as keyof typeof ERROR_MESSAGES];

        expect(result).toEqual({
          status: expectedError.status,
          message: expectedError.message,
          error: expectedError.error,
        });
      });
    });
  });

  describe('createHttpException', () => {
    it('should create correct HttpException object for USER_ALREADY_EXISTS', () => {
      const result = createHttpException('USER_ALREADY_EXISTS');
      expect(result).toEqual({
        statusCode: HttpStatus.CONFLICT,
        message: 'User already exists',
        error: 'Conflict',
      });
    });

    it('should create correct HttpException object for INVALID_CREDENTIALS', () => {
      const result = createHttpException('INVALID_CREDENTIALS');
      expect(result).toEqual({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid credentials',
        error: 'Unauthorized',
      });
    });

    it('should create correct HttpException object for all error types', () => {
      Object.keys(ERROR_MESSAGES).forEach(errorType => {
        const result = createHttpException(
          errorType as keyof typeof ERROR_MESSAGES,
        );
        const expectedError =
          ERROR_MESSAGES[errorType as keyof typeof ERROR_MESSAGES];

        expect(result).toEqual({
          statusCode: expectedError.status,
          message: expectedError.message,
          error: expectedError.error,
        });
      });
    });

    it('should use statusCode instead of status for HttpException', () => {
      const result = createHttpException('INTERNAL_SERVER_ERROR');
      expect(result).toHaveProperty('statusCode');
      expect(result).not.toHaveProperty('status');
    });
  });
});
