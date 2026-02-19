import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductRepository } from '../product.repository';
import { ProductEntity } from '../Product.entity';
import { CategoryEntity } from '../Category.entity';

describe('ProductRepository', () => {
  let repository: ProductRepository;
  let typeOrmRepository: jest.Mocked<Repository<ProductEntity>>;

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

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductRepository,
        {
          provide: getRepositoryToken(ProductEntity),
          useValue: {
            findOne: jest.fn(),
            find: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
      ],
    }).compile();

    repository = module.get<ProductRepository>(ProductRepository);
    typeOrmRepository = module.get(getRepositoryToken(ProductEntity));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findById', () => {
    it('should return a product when found by id', async () => {
      // Arrange
      const productId = 1;
      typeOrmRepository.findOne.mockResolvedValue(mockProduct);

      // Act
      const result = await repository.findById(productId);

      // Assert
      expect(result).toEqual(mockProduct);
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { id: productId, deleted: false },
        relations: ['category', 'images'],
      });
    });

    it('should return null when product not found', async () => {
      // Arrange
      const productId = 999;
      typeOrmRepository.findOne.mockResolvedValue(null);

      // Act
      const result = await repository.findById(productId);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('findByCategoryId', () => {
    it('should return products for a category', async () => {
      // Arrange
      const categoryId = 1;
      const mockProducts = [mockProduct];
      typeOrmRepository.find.mockResolvedValue(mockProducts);

      // Act
      const result = await repository.findByCategoryId(categoryId);

      // Assert
      expect(result).toEqual(mockProducts);
      expect(typeOrmRepository.find).toHaveBeenCalledWith({
        where: { categoryId, deleted: false },
        relations: ['category', 'images'],
        order: { createdAt: 'DESC' },
      });
    });
  });

  describe('findAll', () => {
    it('should return all non-deleted products', async () => {
      // Arrange
      const mockProducts = [mockProduct];
      typeOrmRepository.find.mockResolvedValue(mockProducts);

      // Act
      const result = await repository.findAll();

      // Assert
      expect(result).toEqual(mockProducts);
      expect(typeOrmRepository.find).toHaveBeenCalledWith({
        where: { deleted: false },
        relations: ['category', 'images'],
        order: { createdAt: 'DESC' },
      });
    });
  });

  describe('create', () => {
    it('should create a new product entity', () => {
      // Arrange
      const productData = {
        title: 'New Product',
        price: 99.99,
        categoryId: 1,
      };
      typeOrmRepository.create.mockReturnValue(mockProduct);

      // Act
      const result = repository.create(productData);

      // Assert
      expect(result).toEqual(mockProduct);
      expect(typeOrmRepository.create).toHaveBeenCalledWith(productData);
    });
  });

  describe('save', () => {
    it('should save a product entity', async () => {
      // Arrange
      typeOrmRepository.save.mockResolvedValue(mockProduct);

      // Act
      const result = await repository.save(mockProduct);

      // Assert
      expect(result).toEqual(mockProduct);
      expect(typeOrmRepository.save).toHaveBeenCalledWith(mockProduct);
    });
  });

  describe('findWithPagination', () => {
    it('should return paginated products', async () => {
      // Arrange
      const skip = 0;
      const take = 10;
      const mockProducts = [mockProduct];
      typeOrmRepository.find.mockResolvedValue(mockProducts);

      // Act
      const result = await repository.findWithPagination(skip, take);

      // Assert
      expect(result).toEqual(mockProducts);
      expect(typeOrmRepository.find).toHaveBeenCalledWith({
        where: { deleted: false },
        relations: ['category', 'images'],
        order: { createdAt: 'DESC' },
        skip,
        take,
      });
    });
  });
});
