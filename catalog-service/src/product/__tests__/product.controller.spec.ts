import { Test, TestingModule } from '@nestjs/testing';
import { RpcException } from '@nestjs/microservices';
import { ProductController } from '../product.controller';
import { ProductService } from '../product.service';
import { ProductEntity } from '../../repository/Product.entity';
import { ProductResponse, ProductsResponse } from '@shop/shared';

describe('ProductController', () => {
  let controller: ProductController;
  let productService: jest.Mocked<ProductService>;

  const mockProduct: ProductEntity = {
    id: 1,
    title: 'Test Product',
    description: 'Test Description',
    price: 99.99,
    categoryId: 1,
    deleted: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as ProductEntity;

  const mockProducts: ProductEntity[] = [mockProduct];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductController],
      providers: [
        {
          provide: ProductService,
          useValue: {
            findById: jest.fn(),
            findAll: jest.fn(),
            findByCategoryId: jest.fn(),
            create: jest.fn(),
            findWithPagination: jest.fn(),
            search: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<ProductController>(ProductController);
    productService = module.get(ProductService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findById', () => {
    it('should return product response when product found', async () => {
      // Arrange
      const params = { id: 1 };
      productService.findById.mockResolvedValue(mockProduct);

      // Act
      const result = await controller.findById(params);

      // Assert
      expect(result).toEqual({
        success: true,
        data: mockProduct,
      } as ProductResponse);
      expect(productService.findById).toHaveBeenCalledWith(1);
    });

    it('should throw RpcException when product not found', async () => {
      // Arrange
      const params = { id: 999 };
      const error = new RpcException('Product not found');
      productService.findById.mockRejectedValue(error);

      // Act & Assert
      await expect(controller.findById(params)).rejects.toThrow(RpcException);
    });
  });

  describe('findAll', () => {
    it('should return products response with all products', async () => {
      // Arrange
      productService.findAll.mockResolvedValue(mockProducts);

      // Act
      const result = await controller.findAll();

      // Assert
      expect(result).toEqual({
        success: true,
        data: mockProducts,
      } as ProductsResponse);
      expect(productService.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('findByCategoryId', () => {
    it('should return products for a category', async () => {
      // Arrange
      const params = { categoryId: 1 };
      productService.findByCategoryId.mockResolvedValue(mockProducts);

      // Act
      const result = await controller.findByCategoryId(params);

      // Assert
      expect(result).toEqual({
        success: true,
        data: mockProducts,
      } as ProductsResponse);
      expect(productService.findByCategoryId).toHaveBeenCalledWith(1);
    });
  });

  describe('create', () => {
    it('should create a new product', async () => {
      // Arrange
      const params = {
        title: 'New Product',
        description: 'Description',
        price: 199.99,
        categoryId: 1,
      };
      productService.create.mockResolvedValue(mockProduct);

      // Act
      const result = await controller.create(params);

      // Assert
      expect(result).toEqual({
        success: true,
        data: mockProduct,
      } as ProductResponse);
      expect(productService.create).toHaveBeenCalledWith(params);
    });
  });

  describe('findWithPagination', () => {
    it('should return paginated products', async () => {
      // Arrange
      const params = { skip: 0, take: 10 };
      productService.findWithPagination.mockResolvedValue(mockProducts);

      // Act
      const result = await controller.findWithPagination(params);

      // Assert
      expect(result).toEqual({
        success: true,
        data: mockProducts,
      } as ProductsResponse);
      expect(productService.findWithPagination).toHaveBeenCalledWith(0, 10);
    });
  });

  describe('search', () => {
    it('should return paginated search results', async () => {
      // Arrange
      const params = {
        page: 1,
        limit: 10,
        search: 'test',
        categoryId: 1,
        sortBy: 'title' as const,
        sortOrder: 'asc' as const,
      };
      const searchResult = {
        data: mockProducts,
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };
      productService.search.mockResolvedValue(searchResult);

      // Act
      const result = await controller.search(params);

      // Assert
      expect(result).toEqual({
        success: true,
        data: {
          data: mockProducts,
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
        },
      });
      expect(productService.search).toHaveBeenCalledWith(params);
    });

    it('should handle search with minimal parameters', async () => {
      // Arrange
      const params = { page: 1, limit: 10 };
      const searchResult = {
        data: mockProducts,
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };
      productService.search.mockResolvedValue(searchResult);

      // Act
      const result = await controller.search(params);

      // Assert
      expect(result.success).toBe(true);
      expect(productService.search).toHaveBeenCalledWith(params);
    });
  });
});
