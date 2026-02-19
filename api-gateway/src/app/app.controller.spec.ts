import { Test, TestingModule } from '@nestjs/testing';
import { Response } from 'express';
import { ClientProxy } from '@nestjs/microservices';
import { AppController } from './app.controller';
import { HealthService } from './health.service';
import { isProduction } from '@shop/shared';
import { CreateUserDto, LoginDto } from '@shop/shared/server-index';
import { of, throwError } from 'rxjs';

describe('AppController', () => {
  let controller: AppController;
  let healthService: jest.Mocked<HealthService>;
  let userAuthClient: jest.Mocked<ClientProxy>;
  let categoryClient: jest.Mocked<ClientProxy>;
  let mockResponse: jest.Mocked<Response>;

  beforeEach(async () => {
    const mockHealthService = {
      getHealthStatus: jest.fn(),
    };

    const mockUserAuthClient = {
      send: jest.fn(),
    };

    const mockCategoryClient = {
      send: jest.fn(),
    };

    const mockResponseObject = {
      cookie: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        {
          provide: HealthService,
          useValue: mockHealthService,
        },
        {
          provide: 'USER_AUTH_SERVICE',
          useValue: mockUserAuthClient,
        },
        {
          provide: 'CATEGORY_SERVICE',
          useValue: mockCategoryClient,
        },
      ],
    }).compile();

    controller = module.get<AppController>(AppController);
    healthService = module.get(HealthService);
    userAuthClient = module.get('USER_AUTH_SERVICE');
    categoryClient = module.get('CATEGORY_SERVICE');
    mockResponse = mockResponseObject as unknown as jest.Mocked<Response>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getHealthStatus', () => {
    it('should return health status from health service', () => {
      const expectedData = {
        message: 'API Gateway is running',
        status: 'healthy',
        timestamp: new Date().toISOString(),
      };
      healthService.getHealthStatus.mockReturnValue(expectedData);

      const result = controller.getHealthStatus();

      expect(result).toEqual(expectedData);
      expect(healthService.getHealthStatus).toHaveBeenCalledTimes(1);
    });
  });

  describe('signin', () => {
    it('should send signin request to user auth service', () => {
      const signinData: LoginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      controller.signin(signinData);

      expect(userAuthClient.send).toHaveBeenCalledWith('auth.signin', {
        body: signinData,
      });
    });

    it('should handle different signin data', () => {
      const signinData: LoginDto = {
        email: 'user@test.com',
        password: 'differentPassword',
      };

      controller.signin(signinData);

      expect(userAuthClient.send).toHaveBeenCalledWith('auth.signin', {
        body: signinData,
      });
    });
  });

  describe('signup', () => {
    it('should send signup request and set cookies on success', async () => {
      const signupData: CreateUserDto = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      };

      const mockResult = {
        user: { id: 1, email: 'test@example.com' },
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };

      userAuthClient.send.mockReturnValue(of(mockResult));

      await controller.signup(signupData, mockResponse);

      expect(userAuthClient.send).toHaveBeenCalledWith('auth.signup', {
        body: signupData,
      });
      expect(mockResponse.cookie).toHaveBeenCalledWith(
        'refreshToken',
        'refresh-token',
        {
          httpOnly: true,
          secure: isProduction(),
          maxAge: 7 * 24 * 60 * 60 * 1000,
        },
      );
      expect(mockResponse.cookie).toHaveBeenCalledWith(
        'accessToken',
        'access-token',
        {
          httpOnly: true,
          secure: isProduction(),
          maxAge: 7 * 24 * 60 * 60 * 1000,
        },
      );
    });

    it('should not set cookies if tokens are missing', async () => {
      const signupData: CreateUserDto = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      };

      const mockResult = {
        user: { id: 1, email: 'test@example.com' },
        // Missing tokens
      };

      userAuthClient.send.mockReturnValue(of(mockResult));

      await controller.signup(signupData, mockResponse);

      expect(userAuthClient.send).toHaveBeenCalledWith('auth.signup', {
        body: signupData,
      });
      expect(mockResponse.cookie).not.toHaveBeenCalled();
    });

    it('should throw error if signup fails', async () => {
      const signupData: CreateUserDto = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      };

      const error = new Error('Signup failed');
      userAuthClient.send.mockReturnValue(throwError(() => error));

      await expect(controller.signup(signupData, mockResponse)).rejects.toThrow(
        'Signup failed',
      );
    });
  });

  describe('getProfile', () => {
    it('should send profile request to user auth service', () => {
      const tokenData = { token: 'some-token' };

      controller.getProfile(tokenData);

      expect(userAuthClient.send).toHaveBeenCalledWith(
        'auth.profile',
        tokenData,
      );
    });

    it('should handle different token data', () => {
      const tokenData = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };

      controller.getProfile(tokenData);

      expect(userAuthClient.send).toHaveBeenCalledWith(
        'auth.profile',
        tokenData,
      );
    });
  });

  describe('category routes', () => {
    describe('getProducts', () => {
      it('should send getProducts request to category service', () => {
        controller.getProducts();

        expect(categoryClient.send).toHaveBeenCalledWith(
          'category.getProducts',
          {},
        );
      });
    });

    describe('getProduct', () => {
      it('should send getProduct request to category service', () => {
        const data = { id: 'product-123' };

        controller.getProduct(data);

        expect(categoryClient.send).toHaveBeenCalledWith(
          'category.getProduct',
          data,
        );
      });

      it('should handle different product IDs', () => {
        const data = { id: 'different-product-id' };

        controller.getProduct(data);

        expect(categoryClient.send).toHaveBeenCalledWith(
          'category.getProduct',
          data,
        );
      });
    });

    describe('getCategories', () => {
      it('should send findAll request to category service', () => {
        controller.getCategories();

        expect(categoryClient.send).toHaveBeenCalledWith(
          'category.findAll',
          {},
        );
      });
    });
  });

  describe('error handling', () => {
    it('should handle microservice client errors', async () => {
      const signupData: CreateUserDto = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      };

      const error = new Error('Microservice error');
      userAuthClient.send.mockReturnValue(throwError(() => error));

      await expect(controller.signup(signupData, mockResponse)).rejects.toThrow(
        'Microservice error',
      );
    });
  });

  // Logging is now handled by LoggingMiddleware at API Gateway level
});
