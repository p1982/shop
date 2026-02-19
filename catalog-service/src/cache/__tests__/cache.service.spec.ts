import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { CacheService } from '../cache.service';
import Redis from 'ioredis';

jest.mock('ioredis');

describe('CacheService', () => {
  let service: CacheService;
  let mockRedisClient: jest.Mocked<Redis>;
  let configService: jest.Mocked<ConfigService>;

  beforeEach(async () => {
    // Create mock Redis client
    mockRedisClient = {
      get: jest.fn(),
      set: jest.fn(),
      setex: jest.fn(),
      del: jest.fn(),
      keys: jest.fn(),
      exists: jest.fn(),
      quit: jest.fn(),
      on: jest.fn(),
    } as unknown as jest.Mocked<Redis>;

    // Mock Redis constructor
    (Redis as unknown as jest.Mock).mockImplementation(() => mockRedisClient);

    const mockConfigService = {
      get: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CacheService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<CacheService>(CacheService);
    configService = module.get(ConfigService);

    // Set default config values
    configService.get.mockImplementation((key: string) => {
      if (key === 'REDIS_HOST') return 'localhost';
      if (key === 'REDIS_PORT') return 6379;
      return undefined;
    });

    // Initialize the service
    await service.onModuleInit();
  });

  afterEach(async () => {
    jest.clearAllMocks();
    if (service) {
      await service.onModuleDestroy();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('get', () => {
    it('should get value from cache', async () => {
      // Arrange
      const key = 'test:key';
      const value = 'test-value';
      mockRedisClient.get.mockResolvedValue(value);

      // Act
      const result = await service.get(key);

      // Assert
      expect(mockRedisClient.get).toHaveBeenCalledWith(key);
      expect(result).toBe(value);
    });

    it('should return null when key does not exist', async () => {
      // Arrange
      const key = 'test:key';
      mockRedisClient.get.mockResolvedValue(null);

      // Act
      const result = await service.get(key);

      // Assert
      expect(result).toBeNull();
    });

    it('should handle errors gracefully', async () => {
      // Arrange
      const key = 'test:key';
      mockRedisClient.get.mockRejectedValue(new Error('Redis error'));

      // Act
      const result = await service.get(key);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('set', () => {
    it('should set value in cache without TTL', async () => {
      // Arrange
      const key = 'test:key';
      const value = 'test-value';
      mockRedisClient.set.mockResolvedValue('OK');

      // Act
      const result = await service.set(key, value);

      // Assert
      expect(mockRedisClient.set).toHaveBeenCalledWith(key, value);
      expect(result).toBe('OK');
    });

    it('should set value in cache with TTL', async () => {
      // Arrange
      const key = 'test:key';
      const value = 'test-value';
      const ttl = 3600;
      mockRedisClient.setex.mockResolvedValue('OK');

      // Act
      const result = await service.set(key, value, ttl);

      // Assert
      expect(mockRedisClient.setex).toHaveBeenCalledWith(key, ttl, value);
      expect(result).toBe('OK');
    });

    it('should handle errors gracefully', async () => {
      // Arrange
      const key = 'test:key';
      const value = 'test-value';
      mockRedisClient.set.mockRejectedValue(new Error('Redis error'));

      // Act
      const result = await service.set(key, value);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('del', () => {
    it('should delete a key from cache', async () => {
      // Arrange
      const key = 'test:key';
      mockRedisClient.del.mockResolvedValue(1);

      // Act
      const result = await service.del(key);

      // Assert
      expect(mockRedisClient.del).toHaveBeenCalledWith(key);
      expect(result).toBe(1);
    });

    it('should handle errors gracefully', async () => {
      // Arrange
      const key = 'test:key';
      mockRedisClient.del.mockRejectedValue(new Error('Redis error'));

      // Act
      const result = await service.del(key);

      // Assert
      expect(result).toBe(0);
    });
  });

  describe('delPattern', () => {
    it('should delete keys matching pattern', async () => {
      // Arrange
      const pattern = 'test:*';
      const keys = ['test:1', 'test:2'];
      mockRedisClient.keys.mockResolvedValue(keys);
      mockRedisClient.del.mockResolvedValue(2);

      // Act
      const result = await service.delPattern(pattern);

      // Assert
      expect(mockRedisClient.keys).toHaveBeenCalledWith(pattern);
      expect(mockRedisClient.del).toHaveBeenCalledWith(...keys);
      expect(result).toBe(2);
    });

    it('should return 0 when no keys match pattern', async () => {
      // Arrange
      const pattern = 'test:*';
      mockRedisClient.keys.mockResolvedValue([]);

      // Act
      const result = await service.delPattern(pattern);

      // Assert
      expect(result).toBe(0);
      expect(mockRedisClient.del).not.toHaveBeenCalled();
    });

    it('should handle errors gracefully', async () => {
      // Arrange
      const pattern = 'test:*';
      mockRedisClient.keys.mockRejectedValue(new Error('Redis error'));

      // Act
      const result = await service.delPattern(pattern);

      // Assert
      expect(result).toBe(0);
    });
  });

  describe('exists', () => {
    it('should return true when key exists', async () => {
      // Arrange
      const key = 'test:key';
      mockRedisClient.exists.mockResolvedValue(1);

      // Act
      const result = await service.exists(key);

      // Assert
      expect(mockRedisClient.exists).toHaveBeenCalledWith(key);
      expect(result).toBe(true);
    });

    it('should return false when key does not exist', async () => {
      // Arrange
      const key = 'test:key';
      mockRedisClient.exists.mockResolvedValue(0);

      // Act
      const result = await service.exists(key);

      // Assert
      expect(result).toBe(false);
    });

    it('should handle errors gracefully', async () => {
      // Arrange
      const key = 'test:key';
      mockRedisClient.exists.mockRejectedValue(new Error('Redis error'));

      // Act
      const result = await service.exists(key);

      // Assert
      expect(result).toBe(false);
    });
  });

  describe('getJSON', () => {
    it('should get and parse JSON value from cache', async () => {
      // Arrange
      const key = 'test:key';
      const value = { id: 1, name: 'Test' };
      mockRedisClient.get.mockResolvedValue(JSON.stringify(value));

      // Act
      const result = await service.getJSON(key);

      // Assert
      expect(result).toEqual(value);
    });

    it('should return null when key does not exist', async () => {
      // Arrange
      const key = 'test:key';
      mockRedisClient.get.mockResolvedValue(null);

      // Act
      const result = await service.getJSON(key);

      // Assert
      expect(result).toBeNull();
    });

    it('should handle invalid JSON gracefully', async () => {
      // Arrange
      const key = 'test:key';
      mockRedisClient.get.mockResolvedValue('invalid-json');

      // Act
      const result = await service.getJSON(key);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('setJSON', () => {
    it('should set JSON value in cache', async () => {
      // Arrange
      const key = 'test:key';
      const value = { id: 1, name: 'Test' };
      mockRedisClient.set.mockResolvedValue('OK');

      // Act
      const result = await service.setJSON(key, value);

      // Assert
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        key,
        JSON.stringify(value),
      );
      expect(result).toBe('OK');
    });

    it('should set JSON value with TTL', async () => {
      // Arrange
      const key = 'test:key';
      const value = { id: 1, name: 'Test' };
      const ttl = 3600;
      mockRedisClient.setex.mockResolvedValue('OK');

      // Act
      const result = await service.setJSON(key, value, ttl);

      // Assert
      expect(mockRedisClient.setex).toHaveBeenCalledWith(
        key,
        ttl,
        JSON.stringify(value),
      );
      expect(result).toBe('OK');
    });

    it('should handle errors gracefully', async () => {
      // Arrange
      const key = 'test:key';
      const value = { id: 1, name: 'Test' };
      mockRedisClient.set.mockRejectedValue(new Error('Redis error'));

      // Act
      const result = await service.setJSON(key, value);

      // Assert
      expect(result).toBeNull();
    });
  });
});
