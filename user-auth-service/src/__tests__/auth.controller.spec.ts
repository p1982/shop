import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from '../auth/auth.controller';
import { AuthService } from '../auth/auth.service';
import {
  UserSignupRequest,
  UserSigninRequest,
  UserLoginResponse,
  User,
} from '@shop/shared';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: jest.Mocked<AuthService>;

  const mockUserResponse: UserLoginResponse = {
    user: {
      id: '1',
      email: 'test@example.com',
    } as Partial<User>,
    accessToken: 'access-token',
    refreshToken: 'refresh-token',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            signup: jest.fn(),
            signin: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('signup', () => {
    const signupData = {
      body: {
        email: 'test@example.com',
        password: 'Password123',
      } as UserSignupRequest,
    };

    it('should successfully register a new user', async () => {
      // Arrange
      authService.signup.mockResolvedValue(mockUserResponse);

      // Act
      const result = await controller.signup(signupData);

      // Assert
      expect(authService.signup).toHaveBeenCalledWith(signupData.body);
      expect(result).toEqual(mockUserResponse);
    });

    it('should handle signup errors', async () => {
      // Arrange
      const error = new Error('User already exists');
      authService.signup.mockRejectedValue(error);

      // Act & Assert
      await expect(controller.signup(signupData)).rejects.toThrow(error);
      expect(authService.signup).toHaveBeenCalledWith(signupData.body);
    });
  });

  describe('signin', () => {
    const signinData = {
      body: {
        email: 'test@example.com',
        password: 'Password123',
      } as UserSigninRequest,
    };

    it('should successfully authenticate user', async () => {
      // Arrange
      authService.signin.mockResolvedValue(mockUserResponse);

      // Act
      const result = await controller.signin(signinData);

      // Assert
      expect(authService.signin).toHaveBeenCalledWith(signinData.body);
      expect(result).toEqual(mockUserResponse);
    });

    it('should handle signin errors', async () => {
      // Arrange
      const error = new Error('Invalid credentials');
      authService.signin.mockRejectedValue(error);

      // Act & Assert
      await expect(controller.signin(signinData)).rejects.toThrow(error);
      expect(authService.signin).toHaveBeenCalledWith(signinData.body);
    });

    it('should handle RpcException from auth service', async () => {
      // Arrange
      const { RpcException } = require('@nestjs/microservices');
      const rpcError = new RpcException('User not found');
      authService.signin.mockRejectedValue(rpcError);

      // Act & Assert
      await expect(controller.signin(signinData)).rejects.toThrow(rpcError);
    });

    it('should handle malformed request data', async () => {
      // Arrange
      const malformedData = {
        body: {
          email: 'test@example.com',
          // password missing
        } as Partial<UserSigninRequest>,
      };
      const error = new Error('Password is required');
      authService.signin.mockRejectedValue(error);

      // Act & Assert
      await expect(controller.signin(malformedData)).rejects.toThrow(error);
    });

    it('should handle empty request body', async () => {
      // Arrange
      const emptyData = { body: {} as UserSigninRequest };
      const error = new Error('Invalid request body');
      authService.signin.mockRejectedValue(error);

      // Act & Assert
      await expect(controller.signin(emptyData)).rejects.toThrow(error);
    });
  });

  // Logging is now handled by LoggingMiddleware at API Gateway level

  describe('data validation', () => {
    it('should pass through valid signup data', async () => {
      // Arrange
      const signupData = {
        body: {
          email: 'valid@example.com',
          password: 'ValidPassword123',
        } as UserSignupRequest,
      };
      authService.signup.mockResolvedValue(mockUserResponse);

      // Act
      const result = await controller.signup(signupData);

      // Assert
      expect(authService.signup).toHaveBeenCalledWith(signupData.body);
      expect(result).toEqual(mockUserResponse);
    });

    it('should pass through valid signin data', async () => {
      // Arrange
      const signinData = {
        body: {
          email: 'valid@example.com',
          password: 'ValidPassword123',
        } as UserSigninRequest,
      };
      authService.signin.mockResolvedValue(mockUserResponse);

      // Act
      const result = await controller.signin(signinData);

      // Assert
      expect(authService.signin).toHaveBeenCalledWith(signinData.body);
      expect(result).toEqual(mockUserResponse);
    });
  });

  describe('response handling', () => {
    it('should return complete user response for signup', async () => {
      // Arrange
      const signupData = {
        body: {
          email: 'test@example.com',
          password: 'Password123',
        } as UserSignupRequest,
      };
      const completeResponse: UserLoginResponse = {
        user: {
          id: 1,
          email: 'test@example.com',
          password: undefined,
          deleted: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as Partial<User>,
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };
      authService.signup.mockResolvedValue(completeResponse);

      // Act
      const result = await controller.signup(signupData);

      // Assert
      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.user).toHaveProperty('id');
      expect(result.user).toHaveProperty('email');
      expect(result.user.password).toBeUndefined();
    });

    it('should return complete user response for signin', async () => {
      // Arrange
      const signinData = {
        body: {
          email: 'test@example.com',
          password: 'Password123',
        } as UserSigninRequest,
      };
      const completeResponse: UserLoginResponse = {
        user: {
          id: 1,
          email: 'test@example.com',
          password: undefined,
          deleted: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as Partial<User>,
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };
      authService.signin.mockResolvedValue(completeResponse);

      // Act
      const result = await controller.signin(signinData);

      // Assert
      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.user).toHaveProperty('id');
      expect(result.user).toHaveProperty('email');
      expect(result.user.password).toBeUndefined();
    });
  });
});
