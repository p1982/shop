import { Test, TestingModule } from '@nestjs/testing';
import { RpcException } from '@nestjs/microservices';
import { ProductService } from '../product.service';
import { ProductRepository } from '../../repository/product.repository';
import { ProductEntity } from '../../repository/Product.entity';
import { CategoryEntity } from '../../repository/Category.entity';
import { CacheService } from '../../cache/cache.service';

describe('ProductService', () => {
  let service: ProductService;
  let productRepository: jest.Mocked<ProductRepository>;
  let cacheService: jest.Mocked<CacheService>;

  const mockCategory: CategoryEntity = {
    id: 1,
    title: 'Чоловічий одяг',
    deleted: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  } as CategoryEntity;

  const mockProduct: ProductEntity = {
    id: 1,
    title: 'Test Product',
    description: 'Test Description',
    price: 99.99,
    categoryId: 1,
    category: mockCategory,
    images: [],
    deleted: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  } as ProductEntity;

  const mockProducts: ProductEntity[] = [
    mockProduct,
    {
      id: 2,
      title: 'Another Product',
      description: 'Another Description',
      price: 149.99,
      categoryId: 1,
      category: mockCategory,
      images: [],
      deleted: false,
      createdAt: new Date('2024-01-02'),
      updatedAt: new Date('2024-01-02'),
    } as ProductEntity,
  ];

  beforeEach(async () => {
    const mockCacheService = {
      getJSON: jest.fn(),
      setJSON: jest.fn(),
      del: jest.fn(),
      delPattern: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        {
          provide: ProductRepository,
          useValue: {
            findById: jest.fn(),
            findAll: jest.fn(),
            findByCategoryId: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            findWithPagination: jest.fn(),
            search: jest.fn(),
          },
        },
        {
          provide: CacheService,
          useValue: mockCacheService,
        },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);
    productRepository = module.get(ProductRepository);
    cacheService = module.get(CacheService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findById', () => {
    it('should return a product when found', async () => {
      // Arrange
      const productId = 1;
      productRepository.findById.mockResolvedValue(mockProduct);

      // Act
      const result = await service.findById(productId);

      // Assert
      expect(result).toEqual(mockProduct);
      expect(productRepository.findById).toHaveBeenCalledWith(productId);
      expect(productRepository.findById).toHaveBeenCalledTimes(1);
    });

    it('should throw RpcException when product not found', async () => {
      // Arrange
      const productId = 999;
      cacheService.getJSON.mockResolvedValue(null);
      productRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(service.findById(productId)).rejects.toThrow(RpcException);
      expect(productRepository.findById).toHaveBeenCalledWith(productId);
    });

    it('should return product with all properties', async () => {
      // Arrange
      const productId = 1;
      productRepository.findById.mockResolvedValue(mockProduct);

      // Act
      const result = await service.findById(productId);

      // Assert
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('title');
      expect(result).toHaveProperty('description');
      expect(result).toHaveProperty('price');
      expect(result).toHaveProperty('categoryId');
      expect(result?.title).toBe('Test Product');
    });
  });

  describe('findAll', () => {
    it('should return all products', async () => {
      // Arrange
      productRepository.findAll.mockResolvedValue(mockProducts);

      // Act
      const result = await service.findAll();

      // Assert
      expect(result).toEqual(mockProducts);
      expect(result.length).toBe(2);
      expect(productRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return empty array when no products exist', async () => {
      // Arrange
      productRepository.findAll.mockResolvedValue([]);

      // Act
      const result = await service.findAll();

      // Assert
      expect(result).toEqual([]);
      expect(result.length).toBe(0);
    });
  });

  describe('findByCategoryId', () => {
    it('should return products for a category', async () => {
      // Arrange
      const categoryId = 1;
      productRepository.findByCategoryId.mockResolvedValue([mockProduct]);

      // Act
      const result = await service.findByCategoryId(categoryId);

      // Assert
      expect(result).toEqual([mockProduct]);
      expect(productRepository.findByCategoryId).toHaveBeenCalledWith(
        categoryId,
      );
    });

    it('should return empty array when no products in category', async () => {
      // Arrange
      const categoryId = 999;
      productRepository.findByCategoryId.mockResolvedValue([]);

      // Act
      const result = await service.findByCategoryId(categoryId);

      // Assert
      expect(result).toEqual([]);
      expect(result.length).toBe(0);
    });
  });

  describe('create', () => {
    it('should create a new product', async () => {
      // Arrange
      const productData = {
        title: 'New Product',
        description: 'New Description',
        price: 199.99,
        categoryId: 1,
      };
      const createdProduct = {
        ...productData,
        id: 3,
        deleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as ProductEntity;

      productRepository.create.mockReturnValue(createdProduct);
      productRepository.save.mockResolvedValue(createdProduct);

      // Act
      const result = await service.create(productData);

      // Assert
      expect(result).toEqual(createdProduct);
      expect(productRepository.create).toHaveBeenCalledWith({
        ...productData,
        deleted: false,
      });
      expect(productRepository.save).toHaveBeenCalledWith(createdProduct);
    });

    it('should throw RpcException when title is missing', async () => {
      // Arrange
      const productData = {
        description: 'Description',
        price: 99.99,
        categoryId: 1,
      } as Partial<ProductEntity>;

      // Act & Assert
      await expect(service.create(productData)).rejects.toThrow(RpcException);
    });

    it('should throw RpcException when price is missing', async () => {
      // Arrange
      const productData = {
        title: 'Product',
        description: 'Description',
        categoryId: 1,
      } as Partial<ProductEntity>;

      // Act & Assert
      await expect(service.create(productData)).rejects.toThrow(RpcException);
    });

    it('should throw RpcException when categoryId is missing', async () => {
      // Arrange
      const productData = {
        title: 'Product',
        description: 'Description',
        price: 99.99,
      } as Partial<ProductEntity>;

      // Act & Assert
      await expect(service.create(productData)).rejects.toThrow(RpcException);
    });
  });

  describe('findWithPagination', () => {
    it('should return paginated products', async () => {
      // Arrange
      const skip = 0;
      const take = 10;
      productRepository.findWithPagination.mockResolvedValue(mockProducts);

      // Act
      const result = await service.findWithPagination(skip, take);

      // Assert
      expect(result).toEqual(mockProducts);
      expect(productRepository.findWithPagination).toHaveBeenCalledWith(
        skip,
        take,
      );
    });

    it('should use default pagination values', async () => {
      // Arrange
      productRepository.findWithPagination.mockResolvedValue(mockProducts);

      // Act
      const result = await service.findWithPagination();

      // Assert
      expect(result).toEqual(mockProducts);
      expect(productRepository.findWithPagination).toHaveBeenCalledWith(0, 10);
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
        products: mockProducts,
        total: 2,
      };
      productRepository.search.mockResolvedValue(searchResult);

      // Act
      const result = await service.search(params);

      // Assert
      expect(result).toEqual({
        data: mockProducts,
        total: 2,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
      expect(productRepository.search).toHaveBeenCalledWith({
        ...params,
        page: 1,
        limit: 10,
      });
    });

    it('should normalize page to minimum 1', async () => {
      // Arrange
      const params = { page: 0, limit: 10 };
      const searchResult = { products: mockProducts, total: 2 };
      productRepository.search.mockResolvedValue(searchResult);

      // Act
      const result = await service.search(params);

      // Assert
      expect(result.page).toBe(1);
      expect(productRepository.search).toHaveBeenCalledWith({
        ...params,
        page: 1,
        limit: 10,
      });
    });

    it('should normalize limit to maximum 100', async () => {
      // Arrange
      const params = { page: 1, limit: 200 };
      const searchResult = { products: mockProducts, total: 2 };
      productRepository.search.mockResolvedValue(searchResult);

      // Act
      const result = await service.search(params);

      // Assert
      expect(result.limit).toBe(100);
      expect(productRepository.search).toHaveBeenCalledWith({
        ...params,
        page: 1,
        limit: 100,
      });
    });

    it('should calculate totalPages correctly', async () => {
      // Arrange
      const params = { page: 1, limit: 10 };
      const searchResult = { products: mockProducts, total: 25 };
      productRepository.search.mockResolvedValue(searchResult);

      // Act
      const result = await service.search(params);

      // Assert
      expect(result.totalPages).toBe(3); // Math.ceil(25 / 10) = 3
    });

    it('should use default pagination values when not provided', async () => {
      // Arrange
      const params = {};
      const searchResult = { products: mockProducts, total: 2 };
      productRepository.search.mockResolvedValue(searchResult);

      // Act
      const result = await service.search(params);

      // Assert
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(productRepository.search).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
      });
    });
  });
});
