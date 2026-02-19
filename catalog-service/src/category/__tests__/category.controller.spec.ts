import { Test, TestingModule } from '@nestjs/testing';
import { RpcException } from '@nestjs/microservices';
import { CategoryController } from '../category.controller';
import { CategoryService } from '../category.service';
import { CategoryEntity } from '../../repository/Category.entity';
import { CategoryResponse, CategoriesResponse } from '@shop/shared';

describe('CategoryController', () => {
  let controller: CategoryController;
  let categoryService: jest.Mocked<CategoryService>;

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
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoryController],
      providers: [
        {
          provide: CategoryService,
          useValue: {
            findByName: jest.fn(),
            findAllCategory: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<CategoryController>(CategoryController);
    categoryService = module.get(CategoryService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findByName', () => {
    it('should return category response when category found', async () => {
      // Arrange
      const params = { title: 'Чоловічий одяг' };
      categoryService.findByName.mockResolvedValue(mockCategory);

      // Act
      const result = await controller.findByName(params);

      // Assert
      expect(result).toEqual({
        success: true,
        data: mockCategory,
      } as CategoryResponse);
      expect(categoryService.findByName).toHaveBeenCalledWith('Чоловічий одяг');
      expect(categoryService.findByName).toHaveBeenCalledTimes(1);
    });

    it('should throw RpcException when category not found', async () => {
      // Arrange
      const params = { title: 'Неіснуюча категорія' };
      const error = new RpcException('Category not found');
      categoryService.findByName.mockRejectedValue(error);

      // Act & Assert
      await expect(controller.findByName(params)).rejects.toThrow(RpcException);
      expect(categoryService.findByName).toHaveBeenCalledWith('Неіснуюча категорія');
    });

    it('should return response with success flag', async () => {
      // Arrange
      const params = { title: 'Чоловічий одяг' };
      categoryService.findByName.mockResolvedValue(mockCategory);

      // Act
      const result = await controller.findByName(params);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockCategory);
    });

    it('should handle different category titles', async () => {
      // Arrange
      const params = { title: 'Взуття' };
      const footwearCategory: CategoryEntity = {
        id: 2,
        title: 'Взуття',
        deleted: false,
        createdAt: new Date('2024-01-02'),
        updatedAt: new Date('2024-01-02'),
      } as CategoryEntity;
      categoryService.findByName.mockResolvedValue(footwearCategory);

      // Act
      const result = await controller.findByName(params);

      // Assert
      expect(result.data?.title).toBe('Взуття');
      expect(categoryService.findByName).toHaveBeenCalledWith('Взуття');
    });

    it('should handle service errors', async () => {
      // Arrange
      const params = { title: 'Чоловічий одяг' };
      const error = new Error('Service error');
      categoryService.findByName.mockRejectedValue(error);

      // Act & Assert
      await expect(controller.findByName(params)).rejects.toThrow(
        'Service error',
      );
    });

    it('should pass through RpcException from service', async () => {
      // Arrange
      const params = { title: 'Неіснуюча категорія' };
      const rpcError = new RpcException('CATEGORY_NOT_FOUND');
      categoryService.findByName.mockRejectedValue(rpcError);

      // Act & Assert
      await expect(controller.findByName(params)).rejects.toThrow(RpcException);
    });
  });

  describe('findAllCategory', () => {
    it('should return categories response with all categories', async () => {
      // Arrange
      categoryService.findAllCategory.mockResolvedValue(mockCategories);

      // Act
      const result = await controller.findAllCategory();

      // Assert
      expect(result).toEqual({
        success: true,
        data: mockCategories,
      } as CategoriesResponse);
      expect(categoryService.findAllCategory).toHaveBeenCalledTimes(1);
    });

    it('should return empty array when no categories exist', async () => {
      // Arrange
      categoryService.findAllCategory.mockResolvedValue([]);

      // Act
      const result = await controller.findAllCategory();

      // Assert
      expect(result).toEqual({
        success: true,
        data: [],
      } as CategoriesResponse);
      expect(result.data.length).toBe(0);
    });

    it('should return response with success flag', async () => {
      // Arrange
      categoryService.findAllCategory.mockResolvedValue(mockCategories);

      // Act
      const result = await controller.findAllCategory();

      // Assert
      expect(result.success).toBe(true);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should handle service errors', async () => {
      // Arrange
      const error = new Error('Database error');
      categoryService.findAllCategory.mockRejectedValue(error);

      // Act & Assert
      await expect(controller.findAllCategory()).rejects.toThrow(
        'Database error',
      );
    });

    it('should return correct number of categories', async () => {
      // Arrange
      categoryService.findAllCategory.mockResolvedValue(mockCategories);

      // Act
      const result = await controller.findAllCategory();

      // Assert
      expect(result.data.length).toBe(2);
      expect(result.data[0].title).toBe('Чоловічий одяг');
      expect(result.data[1].title).toBe('Взуття');
    });

    it('should call service findAllCategory method', async () => {
      // Arrange
      categoryService.findAllCategory.mockResolvedValue(mockCategories);

      // Act
      await controller.findAllCategory();

      // Assert
      expect(categoryService.findAllCategory).toHaveBeenCalled();
      expect(categoryService.findAllCategory).toHaveBeenCalledTimes(1);
    });
  });

  describe('response format', () => {
    it('should return CategoryResponse format for findByName', async () => {
      // Arrange
      const params = { title: 'Чоловічий одяг' };
      categoryService.findByName.mockResolvedValue(mockCategory);

      // Act
      const result = await controller.findByName(params);

      // Assert
      expect(result).toHaveProperty('success');
      expect(result).toHaveProperty('data');
      expect(typeof result.success).toBe('boolean');
      expect(result.data).toHaveProperty('id');
      expect(result.data).toHaveProperty('title');
    });

    it('should return CategoriesResponse format for findAllCategory', async () => {
      // Arrange
      categoryService.findAllCategory.mockResolvedValue(mockCategories);

      // Act
      const result = await controller.findAllCategory();

      // Assert
      expect(result).toHaveProperty('success');
      expect(result).toHaveProperty('data');
      expect(typeof result.success).toBe('boolean');
      expect(Array.isArray(result.data)).toBe(true);
    });
  });

  describe('error propagation', () => {
    it('should propagate RpcException from service', async () => {
      // Arrange
      const params = { title: 'Неіснуюча категорія' };
      const rpcError = new RpcException('CATEGORY_NOT_FOUND');
      categoryService.findByName.mockRejectedValue(rpcError);

      // Act & Assert
      await expect(controller.findByName(params)).rejects.toBe(rpcError);
    });

    it('should propagate generic errors from service', async () => {
      // Arrange
      const error = new Error('Generic error');
      categoryService.findAllCategory.mockRejectedValue(error);

      // Act & Assert
      await expect(controller.findAllCategory()).rejects.toBe(error);
    });
  });
});

