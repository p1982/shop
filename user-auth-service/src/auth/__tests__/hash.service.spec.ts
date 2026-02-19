import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { HashService } from '../hash.service';

jest.mock('bcrypt');

describe('HashService', () => {
  let service: HashService;
  const mockedBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HashService],
    }).compile();

    service = module.get<HashService>(HashService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('hash', () => {
    it('should hash a password', async () => {
      // Arrange
      const plainPassword = 'password123';
      const hashedPassword = 'hashedPassword123';
      mockedBcrypt.genSalt.mockResolvedValue('salt' as never);
      mockedBcrypt.hash.mockResolvedValue(hashedPassword as never);

      // Act
      const result = await service.hash(plainPassword);

      // Assert
      expect(mockedBcrypt.genSalt).toHaveBeenCalledWith(10);
      expect(mockedBcrypt.hash).toHaveBeenCalledWith(plainPassword, 'salt');
      expect(result).toBe(hashedPassword);
    });

    it('should handle hashing errors', async () => {
      // Arrange
      const plainPassword = 'password123';
      const error = new Error('Hashing failed');
      mockedBcrypt.genSalt.mockRejectedValue(error);

      // Act & Assert
      await expect(service.hash(plainPassword)).rejects.toThrow(error);
    });
  });

  describe('compare', () => {
    it('should return true when passwords match', async () => {
      // Arrange
      const plainPassword = 'password123';
      const hashedPassword = 'hashedPassword123';
      mockedBcrypt.compare.mockResolvedValue(true as never);

      // Act
      const result = await service.compare(plainPassword, hashedPassword);

      // Assert
      expect(mockedBcrypt.compare).toHaveBeenCalledWith(
        plainPassword,
        hashedPassword,
      );
      expect(result).toBe(true);
    });

    it('should return false when passwords do not match', async () => {
      // Arrange
      const plainPassword = 'password123';
      const hashedPassword = 'hashedPassword123';
      mockedBcrypt.compare.mockResolvedValue(false as never);

      // Act
      const result = await service.compare(plainPassword, hashedPassword);

      // Assert
      expect(mockedBcrypt.compare).toHaveBeenCalledWith(
        plainPassword,
        hashedPassword,
      );
      expect(result).toBe(false);
    });

    it('should handle comparison errors', async () => {
      // Arrange
      const plainPassword = 'password123';
      const hashedPassword = 'hashedPassword123';
      const error = new Error('Comparison failed');
      mockedBcrypt.compare.mockRejectedValue(error);

      // Act & Assert
      await expect(
        service.compare(plainPassword, hashedPassword),
      ).rejects.toThrow(error);
    });
  });
});
