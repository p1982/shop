import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RpcException } from '@nestjs/microservices';
import { Repository } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { TokenService } from '../auth/token.service';
import { HashService } from '../auth/hash.service';
import { UserEntity } from '../repository/User.entity';

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: jest.Mocked<Repository<UserEntity>>;
  let tokenService: jest.Mocked<TokenService>;
  let hashService: jest.Mocked<HashService>;

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    password: 'hashedPassword',
    deleted: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as UserEntity;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(UserEntity),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: TokenService,
          useValue: {
            generateJwt: jest.fn(),
          },
        },
        {
          provide: HashService,
          useValue: {
            hash: jest.fn(),
            compare: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userRepository = module.get(getRepositoryToken(UserEntity));
    tokenService = module.get(TokenService);
    hashService = module.get(HashService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('signup', () => {
    const signupData = {
      email: 'test@example.com',
      password: 'Password123',
    };

    it('should successfully create a new user', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(null);
      hashService.hash.mockResolvedValue('hashedPassword');
      userRepository.create.mockReturnValue(mockUser);
      userRepository.save.mockResolvedValue(mockUser);
      tokenService.generateJwt.mockResolvedValue('jwt-token');

      // Act
      const result = await service.signup(signupData);

      // Assert
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { email: signupData.email },
      });
      expect(hashService.hash).toHaveBeenCalledWith(signupData.password);
      expect(userRepository.create).toHaveBeenCalledWith({
        email: signupData.email,
        password: 'hashedPassword',
      });
      expect(userRepository.save).toHaveBeenCalledWith(mockUser);
      expect(tokenService.generateJwt).toHaveBeenCalledTimes(2);
      expect(result).toEqual({
        user: { ...mockUser, password: undefined },
        accessToken: 'jwt-token',
        refreshToken: 'jwt-token',
      });
    });

    it('should throw RpcException when user already exists', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(service.signup(signupData)).rejects.toThrow(RpcException);
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { email: signupData.email },
      });
      expect(userRepository.create).not.toHaveBeenCalled();
    });

    it('should hash password using HashService', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(null);
      hashService.hash.mockResolvedValue('hashedPassword');
      userRepository.create.mockReturnValue(mockUser);
      userRepository.save.mockResolvedValue(mockUser);
      tokenService.generateJwt.mockResolvedValue('jwt-token');

      // Act
      await service.signup(signupData);

      // Assert
      expect(hashService.hash).toHaveBeenCalledWith(signupData.password);
    });
  });

  describe('signin', () => {
    const signinData = {
      email: 'test@example.com',
      password: 'Password123',
    };

    it('should successfully authenticate user with valid credentials', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(mockUser);
      hashService.compare.mockResolvedValue(true);
      tokenService.generateJwt.mockResolvedValue('jwt-token');

      // Act
      const result = await service.signin(signinData);

      // Assert
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { email: signinData.email },
      });
      expect(hashService.compare).toHaveBeenCalledWith(
        signinData.password,
        mockUser.password,
      );
      expect(tokenService.generateJwt).toHaveBeenCalledTimes(2);
      expect(result).toEqual({
        user: { ...mockUser, password: undefined },
        accessToken: 'jwt-token',
        refreshToken: 'jwt-token',
      });
    });

    it('should throw RpcException when user not found', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.signin(signinData)).rejects.toThrow(RpcException);
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { email: signinData.email },
      });
      expect(hashService.compare).not.toHaveBeenCalled();
    });

    it('should throw RpcException when password is invalid', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(mockUser);
      hashService.compare.mockResolvedValue(false);

      // Act & Assert
      await expect(service.signin(signinData)).rejects.toThrow(RpcException);
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { email: signinData.email },
      });
      expect(hashService.compare).toHaveBeenCalledWith(
        signinData.password,
        mockUser.password,
      );
    });
  });

  describe('signup with response object', () => {
    const signupData = {
      email: 'test@example.com',
      password: 'Password123',
    };

    // Cookie setting is now handled at API Gateway level
    it.skip('should not set cookies when response object is null', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(null);
      hashService.hash.mockResolvedValue('hashedPassword');
      userRepository.create.mockReturnValue(mockUser);
      userRepository.save.mockResolvedValue(mockUser);
      tokenService.generateJwt.mockResolvedValue('jwt-token');

      // Act
      const result = await service.signup(signupData);

      // Assert
      expect(result).toBeDefined();
      expect(result.user.password).toBeUndefined();
    });

    it('should handle database errors during signup', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(null);
      hashService.hash.mockResolvedValue('hashedPassword');
      userRepository.create.mockReturnValue(mockUser);
      userRepository.save.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(service.signup(signupData)).rejects.toThrow(
        'Database error',
      );
    });

    it('should handle hash service errors during signup', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(null);
      hashService.hash.mockRejectedValue(new Error('Hash service error'));

      // Act & Assert
      await expect(service.signup(signupData)).rejects.toThrow(
        'Hash service error',
      );
    });
  });

  describe('signin edge cases', () => {
    const signinData = {
      email: 'test@example.com',
      password: 'Password123',
    };

    it('should handle database errors during signin', async () => {
      // Arrange
      userRepository.findOne.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(service.signin(signinData)).rejects.toThrow(
        'Database error',
      );
    });

    it('should handle hash service compare errors', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(mockUser);
      hashService.compare.mockRejectedValue(
        new Error('Hash service compare error'),
      );

      // Act & Assert
      await expect(service.signin(signinData)).rejects.toThrow(
        'Hash service compare error',
      );
    });

    it('should handle token generation errors', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(mockUser);
      hashService.compare.mockResolvedValue(true);
      tokenService.generateJwt.mockRejectedValue(
        new Error('Token generation error'),
      );

      // Act & Assert
      await expect(service.signin(signinData)).rejects.toThrow(
        'Token generation error',
      );
    });
  });

  describe('error handling', () => {
    it('should preserve original error messages', async () => {
      // Arrange
      const signupData = {
        email: 'test@example.com',
        password: 'Password123',
      };
      const originalError = new Error('Original error message');
      userRepository.findOne.mockRejectedValue(originalError);

      // Act & Assert
      await expect(service.signup(signupData)).rejects.toThrow(
        'Original error message',
      );
    });

    // Logging is now handled by LoggingMiddleware at API Gateway level
  });
});
