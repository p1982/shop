import { Test, TestingModule } from '@nestjs/testing';
import { HealthService } from '../health.service';

describe('HealthService', () => {
  let service: HealthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HealthService],
    }).compile();

    service = module.get<HealthService>(HealthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getServiceStatus', () => {
    it('should return health status with correct structure', () => {
      // Act
      const result = service.getServiceStatus();

      // Assert
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('status');
      expect(result).toHaveProperty('timestamp');
      expect(result.message).toBe('User Auth Service is running');
      expect(result.status).toBe('healthy');
      expect(result.timestamp).toBeDefined();
      expect(new Date(result.timestamp).toISOString()).toBe(result.timestamp);
    });

    it('should return a valid ISO timestamp', () => {
      // Act
      const result = service.getServiceStatus();

      // Assert
      expect(() => new Date(result.timestamp)).not.toThrow();
      expect(new Date(result.timestamp).toISOString()).toBe(result.timestamp);
    });
  });
});
