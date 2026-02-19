import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { FacebookStrategy } from '../facebook.service';
import { AuthService } from '../auth.service';
import { Request, Response } from 'express';
import { Profile } from 'passport-facebook';
import { PassportValidateResult } from '@shop/shared';

describe('FacebookStrategy', () => {
  let strategy: FacebookStrategy;
  let authService: jest.Mocked<AuthService>;
  let configService: jest.Mocked<ConfigService>;

  const mockProfile: Profile = {
    id: 'facebook123',
    emails: [{ value: 'test@example.com' }],
    name: {
      givenName: 'Test',
      familyName: 'User',
    },
    provider: 'facebook',
    displayName: 'Test User',
  } as Profile;

  const mockRequest = {
    res: {
      cookie: jest.fn(),
    },
  } as unknown as Request;

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    name: 'Test User',
  };

  const mockToken = 'mock-access-token';

  beforeEach(async () => {
    const mockAuthService = {
      findOrCreateUserByProvider: jest.fn(),
    };

    const mockConfigService = {
      get: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FacebookStrategy,
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    strategy = module.get<FacebookStrategy>(FacebookStrategy);
    authService = module.get(AuthService);
    configService = module.get(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(strategy).toBeDefined();
  });

  describe('validate', () => {
    it('should validate Facebook user and return user with token', async () => {
      // Arrange
      const expectedResult: PassportValidateResult = {
        user: mockUser,
        token: mockToken,
      };
      authService.findOrCreateUserByProvider.mockResolvedValue(expectedResult);

      // Act
      const result = await strategy.validate(mockRequest, mockProfile);

      // Assert
      expect(authService.findOrCreateUserByProvider).toHaveBeenCalledWith(
        mockProfile,
        'facebook',
        mockRequest.res,
      );
      expect(result).toEqual(expectedResult);
    });

    it('should handle validation errors', async () => {
      // Arrange
      const error = new Error('Authentication failed');
      authService.findOrCreateUserByProvider.mockRejectedValue(error);

      // Act & Assert
      await expect(strategy.validate(mockRequest, mockProfile)).rejects.toThrow(
        error,
      );
      expect(authService.findOrCreateUserByProvider).toHaveBeenCalledWith(
        mockProfile,
        'facebook',
        mockRequest.res,
      );
    });
  });
});
