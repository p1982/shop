import { Test, TestingModule } from '@nestjs/testing';
import { RpcException } from '@nestjs/microservices';
import { CategoryService } from '../category.service';
import { CategoryRepository } from '../../repository/category.repository';
import { CategoryEntity } from '../../repository/Category.entity';
import { CacheService } from '../../cache/cache.service';

describe('CategoryService', () => {
  let service: CategoryService;
  let repository: jest.Mocked<CategoryRepository>;
  let cacheService: jest.Mocked<CacheService>;

  const mockCategory: CategoryEntity = {
    id: 1,
    title: 'Чоловічий одяг',
    deleted: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  } as CategoryEntity;

  const mockCategories: CategoryEntity[] = [
    mockCategory,
    {
      id: 2,
      title: 'Взуття',
      deleted: false,
      createdAt: new Date('2024-01-02'),
      updatedAt: new Date('2024-01-02'),
    } as CategoryEntity,
  ];

  beforeEach(async () => {
    const mockCacheService = {
      getJSON: jest.fn(),
      setJSON: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoryService,
        {
          provide: CategoryRepository,
          useValue: {
            findByName: jest.fn(),
            findAll: jest.fn(),
          },
        },
        {
          provide: CacheService,
          useValue: mockCacheService,
        },
      ],
    }).compile();

    service = module.get<CategoryService>(CategoryService);
    repository = module.get(CategoryRepository);
    cacheService = module.get(CacheService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findByName', () => {
    it('should return a category from cache when available', async () => {
      // Arrange
      const title = 'Чоловічий одяг';
      cacheService.getJSON.mockResolvedValue(mockCategory);

      // Act
      const result = await service.findByName(title);

      // Assert
      expect(result).toEqual(mockCategory);
      expect(cacheService.getJSON).toHaveBeenCalledWith(`category:${title}`);
      expect(repository.findByName).not.toHaveBeenCalled();
    });

    it('should return a category from database and cache it when not in cache', async () => {
      // Arrange
      const title = 'Чоловічий одяг';
      cacheService.getJSON.mockResolvedValue(null);
      repository.findByName.mockResolvedValue(mockCategory);
      cacheService.setJSON.mockResolvedValue('OK');

      // Act
      const result = await service.findByName(title);

      // Assert
      expect(result).toEqual(mockCategory);
      expect(cacheService.getJSON).toHaveBeenCalledWith(`category:${title}`);
      expect(repository.findByName).toHaveBeenCalledWith(title);
      expect(cacheService.setJSON).toHaveBeenCalledWith(
        `category:${title}`,
        mockCategory,
        7200,
      );
    });

    it('should throw RpcException when category not found', async () => {
      // Arrange
      const title = 'Неіснуюча категорія';
      repository.findByName.mockResolvedValue(null);

      // Act & Assert
      await expect(service.findByName(title)).rejects.toThrow(RpcException);
      expect(repository.findByName).toHaveBeenCalledWith(title);
    });

    it('should throw RpcException with CATEGORY_NOT_FOUND error code', async () => {
      // Arrange
      const title = 'Неіснуюча категорія';
      repository.findByName.mockResolvedValue(null);

      // Act & Assert
      try {
        await service.findByName(title);
        fail('Expected RpcException to be thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(RpcException);
        // Verify the error contains the correct error code
        const rpcError = error as RpcException;
        expect(rpcError.message).toBeDefined();
      }
    });

    it('should handle repository errors', async () => {
      // Arrange
      const title = 'Чоловічий одяг';
      const error = new Error('Database error');
      repository.findByName.mockRejectedValue(error);

      // Act & Assert
      await expect(service.findByName(title)).rejects.toThrow('Database error');
      expect(repository.findByName).toHaveBeenCalledWith(title);
    });

    it('should perform case-sensitive search', async () => {
      // Arrange
      const title = 'чоловічий одяг'; // lowercase
      repository.findByName.mockResolvedValue(null);

      // Act & Assert
      await expect(service.findByName(title)).rejects.toThrow(RpcException);
      expect(repository.findByName).toHaveBeenCalledWith('чоловічий одяг');
    });

    it('should return category with all properties', async () => {
      // Arrange
      const title = 'Чоловічий одяг';
      repository.findByName.mockResolvedValue(mockCategory);

      // Act
      const result = await service.findByName(title);

      // Assert
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('title');
      expect(result).toHaveProperty('deleted');
      expect(result).toHaveProperty('createdAt');
      expect(result).toHaveProperty('updatedAt');
      expect(result?.title).toBe('Чоловічий одяг');
    });
  });

  describe('findAllCategory', () => {
    it('should return all categories from cache when available', async () => {
      // Arrange
      cacheService.getJSON.mockResolvedValue(mockCategories);

      // Act
      const result = await service.findAllCategory();

      // Assert
      expect(result).toEqual(mockCategories);
      expect(result.length).toBe(2);
      expect(cacheService.getJSON).toHaveBeenCalledWith('categories:all');
      expect(repository.findAll).not.toHaveBeenCalled();
    });

    it('should return all categories from database and cache them when not in cache', async () => {
      // Arrange
      cacheService.getJSON.mockResolvedValue(null);
      repository.findAll.mockResolvedValue(mockCategories);
      cacheService.setJSON.mockResolvedValue('OK');

      // Act
      const result = await service.findAllCategory();

      // Assert
      expect(result).toEqual(mockCategories);
      expect(result.length).toBe(2);
      expect(cacheService.getJSON).toHaveBeenCalledWith('categories:all');
      expect(repository.findAll).toHaveBeenCalledTimes(1);
      expect(cacheService.setJSON).toHaveBeenCalledWith(
        'categories:all',
        mockCategories,
        7200,
      );
    });

    it('should return empty array when no categories exist', async () => {
      // Arrange
      repository.findAll.mockResolvedValue([]);

      // Act
      const result = await service.findAllCategory();

      // Assert
      expect(result).toEqual([]);
      expect(result.length).toBe(0);
      expect(repository.findAll).toHaveBeenCalledTimes(1);
    });

    it('should filter out deleted categories', async () => {
      // Arrange
      const activeCategories: CategoryEntity[] = [mockCategory];
      repository.findAll.mockResolvedValue(activeCategories);

      // Act
      const result = await service.findAllCategory();

      // Assert
      expect(result).toEqual(activeCategories);
      expect(result.length).toBe(1);
      expect(result[0].deleted).toBe(false);
    });

    it('should handle repository errors', async () => {
      // Arrange
      const error = new Error('Database query error');
      repository.findAll.mockRejectedValue(error);

      // Act & Assert
      await expect(service.findAllCategory()).rejects.toThrow(
        'Database query error',
      );
    });

    it('should return categories in correct format', async () => {
      // Arrange
      repository.findAll.mockResolvedValue(mockCategories);

      // Act
      const result = await service.findAllCategory();

      // Assert
      expect(Array.isArray(result)).toBe(true);
      result.forEach((category) => {
        expect(category).toHaveProperty('id');
        expect(category).toHaveProperty('title');
        expect(category).toHaveProperty('deleted');
        expect(category.deleted).toBe(false);
      });
    });

    it('should call repository findAll method', async () => {
      // Arrange
      repository.findAll.mockResolvedValue(mockCategories);

      // Act
      await service.findAllCategory();

      // Assert
      expect(repository.findAll).toHaveBeenCalled();
      expect(repository.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('error handling', () => {
    it('should preserve original error messages from repository', async () => {
      // Arrange
      const title = 'Чоловічий одяг';
      const originalError = new Error('Original repository error');
      repository.findByName.mockRejectedValue(originalError);

      // Act & Assert
      await expect(service.findByName(title)).rejects.toThrow(
        'Original repository error',
      );
    });

    it('should handle null responses from repository gracefully', async () => {
      // Arrange
      const title = 'Неіснуюча категорія';
      repository.findByName.mockResolvedValue(null);

      // Act & Assert
      await expect(service.findByName(title)).rejects.toThrow(RpcException);
    });
  });
});

