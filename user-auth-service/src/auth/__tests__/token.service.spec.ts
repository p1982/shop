import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import type { StringValue } from 'ms';
import { TokenService } from '../token.service';
import { UserEntity } from '../../repository/User.entity';

describe('TokenService', () => {
  let service: TokenService;
  let jwtService: jest.Mocked<JwtService>;

  const mockUser: UserEntity = {
    id: 1,
    email: 'test@example.com',
    password: 'hashedPassword',
    name: 'Test User',
    role: 'customer',
    createdAt: new Date(),
    updatedAt: new Date(),
  } as UserEntity;

  beforeEach(async () => {
    const mockJwtService = {
      sign: jest.fn(),
      verify: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TokenService,
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<TokenService>(TokenService);
    jwtService = module.get(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateJwt', () => {
    it('should generate JWT token with user data', async () => {
      // Arrange
      const expectedToken = 'mock-jwt-token';
      jwtService.sign.mockReturnValue(expectedToken);

      // Act
      const result = await service.generateJwt(mockUser);

      // Assert
      expect(jwtService.sign).toHaveBeenCalledWith(
        {
          userId: mockUser.id,
          email: mockUser.email,
          name: mockUser.name,
          role: mockUser.role,
        },
        undefined,
      );
      expect(result).toBe(expectedToken);
    });

    it('should generate JWT token with custom options', async () => {
      // Arrange
      const expectedToken = 'mock-jwt-token';
      const options = { expiresIn: '1h' as StringValue };
      jwtService.sign.mockReturnValue(expectedToken);

      // Act
      const result = await service.generateJwt(mockUser, options);

      // Assert
      expect(jwtService.sign).toHaveBeenCalledWith(
        {
          userId: mockUser.id,
          email: mockUser.email,
          name: mockUser.name,
          role: mockUser.role,
        },
        options,
      );
      expect(result).toBe(expectedToken);
    });
  });

  describe('verify', () => {
    it('should verify and decode JWT token', () => {
      // Arrange
      const token = 'mock-jwt-token';
      const expectedPayload = {
        userId: mockUser.id,
        email: mockUser.email,
        name: mockUser.name,
        role: mockUser.role,
      };
      jwtService.verify.mockReturnValue(expectedPayload);

      // Act
      const result = service.verify(token);

      // Assert
      expect(jwtService.verify).toHaveBeenCalledWith(token, undefined);
      expect(result).toEqual(expectedPayload);
    });

    it('should verify token with custom options', () => {
      // Arrange
      const token = 'mock-jwt-token';
      const options = { secret: 'custom-secret' };
      const expectedPayload = {
        userId: mockUser.id,
        email: mockUser.email,
        name: mockUser.name,
        role: mockUser.role,
      };
      jwtService.verify.mockReturnValue(expectedPayload);

      // Act
      const result = service.verify(token, options);

      // Assert
      expect(jwtService.verify).toHaveBeenCalledWith(token, options);
      expect(result).toEqual(expectedPayload);
    });
  });
});
