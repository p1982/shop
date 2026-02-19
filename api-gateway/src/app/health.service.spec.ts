import { Test, TestingModule } from '@nestjs/testing';
import { HealthService } from './health.service';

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

  describe('getHealthStatus', () => {
    it('should return health status with message', () => {
      const result = service.getHealthStatus();
      expect(result).toHaveProperty('message');
      expect(result.message).toBe('API Gateway is running');
    });

    it('should return status as healthy', () => {
      const result = service.getHealthStatus();
      expect(result).toHaveProperty('status');
      expect(result.status).toBe('healthy');
    });

    it('should return timestamp', () => {
      const result = service.getHealthStatus();
      expect(result).toHaveProperty('timestamp');
      expect(result.timestamp).toBeDefined();
    });

    it('should return consistent structure', () => {
      const result = service.getHealthStatus();
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('status');
      expect(result).toHaveProperty('timestamp');
    });
  });
});
