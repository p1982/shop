import { HttpException, HttpStatus } from '@nestjs/common';
import { ArgumentsHost } from '@nestjs/common';
import { Response, Request } from 'express';
import { GlobalExceptionFilter } from './global-exception.filter';

describe('GlobalExceptionFilter', () => {
  let filter: GlobalExceptionFilter;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockArgumentsHost: Partial<ArgumentsHost>;
  let mockLoggerError: jest.SpyInstance;

  beforeEach(() => {
    filter = new GlobalExceptionFilter();
    // Mock logger.error
    mockLoggerError = jest
      .spyOn(filter['logger'], 'error')
      .mockImplementation();

    mockRequest = {
      method: 'GET',
      url: '/test',
    };

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    mockArgumentsHost = {
      switchToHttp: jest.fn().mockReturnValue({
        getResponse: () => mockResponse,
        getRequest: () => mockRequest,
      }),
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('HttpException handling', () => {
    it('should handle HttpException with object response', () => {
      const exception = new HttpException(
        {
          message: 'Custom error',
          error: 'Bad Request',
          details: 'Some details',
        },
        HttpStatus.BAD_REQUEST,
      );

      filter.catch(exception, mockArgumentsHost as ArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Custom error',
        error: 'Bad Request',
        details: 'Some details',
        timestamp: expect.any(String),
        path: '/test',
      });
    });

    it('should handle HttpException with string response', () => {
      const exception = new HttpException(
        'Simple error message',
        HttpStatus.NOT_FOUND,
      );

      filter.catch(exception, mockArgumentsHost as ArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.NOT_FOUND);
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Simple error message',
        error: 'HttpException',
        timestamp: expect.any(String),
        path: '/test',
      });
    });

    it('should handle HttpException with missing message in response', () => {
      const exception = new HttpException(
        { error: 'Bad Request' },
        HttpStatus.BAD_REQUEST,
      );

      filter.catch(exception, mockArgumentsHost as ArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Http Exception',
        error: 'Bad Request',
        timestamp: expect.any(String),
        path: '/test',
      });
    });
  });

  describe('Error handling', () => {
    it('should handle Error with known message', () => {
      const error = new Error('User already exists');

      filter.catch(error, mockArgumentsHost as ArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.CONFLICT);
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: HttpStatus.CONFLICT,
        message: 'User already exists',
        error: 'Conflict',
        timestamp: expect.any(String),
        path: '/test',
      });
    });

    it('should handle Error with unknown message', () => {
      const error = new Error('Unknown error message');

      filter.catch(error, mockArgumentsHost as ArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Internal server error',
        error: 'Internal Server Error',
        timestamp: expect.any(String),
        path: '/test',
      });
    });

    it('should handle Error with stack trace', () => {
      const error = new Error('Test error');
      error.stack = 'Error stack trace';

      filter.catch(error, mockArgumentsHost as ArgumentsHost);

      expect(mockLoggerError).toHaveBeenCalledWith(
        'GET /test - 500 - Internal server error',
        error.stack,
      );
    });
  });

  describe('RpcException handling', () => {
    it('should handle properly formatted RpcException object', () => {
      const rpcException = {
        status: HttpStatus.UNAUTHORIZED,
        message: 'Invalid credentials',
        error: 'Unauthorized',
      };

      filter.catch(rpcException, mockArgumentsHost as ArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.UNAUTHORIZED);
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid credentials',
        error: 'Unauthorized',
        timestamp: expect.any(String),
        path: '/test',
      });
    });

    it('should handle RpcException object with message only', () => {
      const rpcException = {
        message: 'User not found',
        error: 'Not Found',
      };

      filter.catch(rpcException, mockArgumentsHost as ArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.NOT_FOUND);
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'User not found',
        error: 'Not Found',
        timestamp: expect.any(String),
        path: '/test',
      });
    });

    it('should handle RpcException object with unknown message', () => {
      const rpcException = {
        message: 'Unknown error message',
        error: 'Custom Error',
      };

      filter.catch(rpcException, mockArgumentsHost as ArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Unknown error message',
        error: 'Custom Error',
        timestamp: expect.any(String),
        path: '/test',
      });
    });
  });

  describe('Unknown object handling', () => {
    it('should handle null exception', () => {
      filter.catch(null, mockArgumentsHost as ArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Internal server error',
        error: 'Internal Server Error',
        timestamp: expect.any(String),
        path: '/test',
      });
    });

    it('should handle undefined exception', () => {
      filter.catch(undefined, mockArgumentsHost as ArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Internal server error',
        error: 'Internal Server Error',
        timestamp: expect.any(String),
        path: '/test',
      });
    });

    it('should handle primitive value exception', () => {
      filter.catch('string error', mockArgumentsHost as ArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Internal server error',
        error: 'Internal Server Error',
        timestamp: expect.any(String),
        path: '/test',
      });
    });

    it('should handle empty object exception', () => {
      filter.catch({}, mockArgumentsHost as ArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Internal server error',
        error: 'Internal Server Error',
        timestamp: expect.any(String),
        path: '/test',
      });
    });
  });

  describe('Logging', () => {
    it('should log full exception object', () => {
      const exception = new Error('Test error');

      filter.catch(exception, mockArgumentsHost as ArgumentsHost);

      expect(mockLoggerError).toHaveBeenCalledWith(
        'Exception caught:',
        JSON.stringify(exception, null, 2),
      );
    });

    it('should log processed error with context', () => {
      const exception = new Error('User already exists');

      filter.catch(exception, mockArgumentsHost as ArgumentsHost);

      expect(mockLoggerError).toHaveBeenCalledWith(
        'GET /test - 409 - User already exists',
        exception.stack,
      );
    });

    it('should log error without stack for non-Error objects', () => {
      const exception = { message: 'Test error' };

      filter.catch(exception, mockArgumentsHost as ArgumentsHost);

      expect(mockLoggerError).toHaveBeenCalledWith(
        'GET /test - 500 - Test error',
        exception,
      );
    });
  });

  describe('Response format', () => {
    it('should always include required fields in response', () => {
      const exception = new Error('Test error');

      filter.catch(exception, mockArgumentsHost as ArgumentsHost);

      const responseCall = mockResponse.json as jest.Mock;
      const responseData = responseCall.mock.calls[0][0];

      expect(responseData).toHaveProperty('statusCode');
      expect(responseData).toHaveProperty('message');
      expect(responseData).toHaveProperty('error');
      expect(responseData).toHaveProperty('timestamp');
      expect(responseData).toHaveProperty('path');
      expect(typeof responseData.statusCode).toBe('number');
      expect(typeof responseData.message).toBe('string');
      expect(typeof responseData.error).toBe('string');
      expect(typeof responseData.timestamp).toBe('string');
      expect(typeof responseData.path).toBe('string');
    });

    it('should include details when available', () => {
      const exception = new HttpException(
        { message: 'Error', error: 'Bad Request', details: 'Extra info' },
        HttpStatus.BAD_REQUEST,
      );

      filter.catch(exception, mockArgumentsHost as ArgumentsHost);

      const responseCall = mockResponse.json as jest.Mock;
      const responseData = responseCall.mock.calls[0][0];

      expect(responseData).toHaveProperty('details');
      expect(responseData.details).toBe('Extra info');
    });

    it('should not include details when not available', () => {
      const exception = new Error('Test error');

      filter.catch(exception, mockArgumentsHost as ArgumentsHost);

      const responseCall = mockResponse.json as jest.Mock;
      const responseData = responseCall.mock.calls[0][0];

      expect(responseData).not.toHaveProperty('details');
    });
  });
});
