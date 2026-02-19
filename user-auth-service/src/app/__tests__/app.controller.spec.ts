import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from '../app.controller';
import { HealthService } from '../health.service';

describe('AppController', () => {
  let controller: AppController;
  let healthService: jest.Mocked<HealthService>;

  beforeEach(async () => {
    const mockHealthService = {
      getServiceStatus: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        {
          provide: HealthService,
          useValue: mockHealthService,
        },
      ],
    }).compile();

    controller = module.get<AppController>(AppController);
    healthService = module.get(HealthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getServiceStatus', () => {
    it('should return service status', () => {
      // Arrange
      const expectedStatus = {
        message: 'User Auth Service is running',
        status: 'healthy',
        timestamp: new Date().toISOString(),
      };
      healthService.getServiceStatus.mockReturnValue(expectedStatus);

      // Act
      const result = controller.getServiceStatus();

      // Assert
      expect(healthService.getServiceStatus).toHaveBeenCalled();
      expect(result).toEqual(expectedStatus);
    });
  });
});
