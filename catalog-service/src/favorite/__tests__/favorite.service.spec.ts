import { Test, TestingModule } from '@nestjs/testing';
import { RpcException } from '@nestjs/microservices';
import { FavoriteService } from '../favorite.service';
import { FavoriteRepository } from '../../repository/favorite.repository';
import { ProductRepository } from '../../repository/product.repository';
import { FavoriteEntity } from '@shop/shared/server-index';
import { ProductEntity } from '../../repository/Product.entity';

describe('FavoriteService', () => {
  let service: FavoriteService;
  let favoriteRepository: jest.Mocked<FavoriteRepository>;
  let productRepository: jest.Mocked<ProductRepository>;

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

  const mockFavorite: FavoriteEntity = {
    id: 1,
    userId: 1,
    productId: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as FavoriteEntity;

  const mockFavorites: FavoriteEntity[] = [
    mockFavorite,
    {
      id: 2,
      userId: 1,
      productId: 2,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as FavoriteEntity,
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FavoriteService,
        {
          provide: FavoriteRepository,
          useValue: {
            findByUserId: jest.fn(),
            findByUserAndProduct: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: ProductRepository,
          useValue: {
            findById: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<FavoriteService>(FavoriteService);
    favoriteRepository = module.get(FavoriteRepository);
    productRepository = module.get(ProductRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getUserFavorites', () => {
    it('should return all favorites for a user', async () => {
      // Arrange
      const userId = 1;
      favoriteRepository.findByUserId.mockResolvedValue(mockFavorites);

      // Act
      const result = await service.getUserFavorites(userId);

      // Assert
      expect(result).toEqual(mockFavorites);
      expect(favoriteRepository.findByUserId).toHaveBeenCalledWith(userId);
    });

    it('should return empty array when no favorites exist', async () => {
      // Arrange
      const userId = 1;
      favoriteRepository.findByUserId.mockResolvedValue([]);

      // Act
      const result = await service.getUserFavorites(userId);

      // Assert
      expect(result).toEqual([]);
      expect(result.length).toBe(0);
    });
  });

  describe('addFavorite', () => {
    it('should add product to favorites', async () => {
      // Arrange
      const userId = 1;
      const productId = 1;

      productRepository.findById.mockResolvedValue(mockProduct);
      favoriteRepository.findByUserAndProduct.mockResolvedValue(null);
      favoriteRepository.create.mockReturnValue(mockFavorite);
      favoriteRepository.save.mockResolvedValue(mockFavorite);

      // Act
      const result = await service.addFavorite(userId, productId);

      // Assert
      expect(result).toEqual(mockFavorite);
      expect(productRepository.findById).toHaveBeenCalledWith(productId);
      expect(favoriteRepository.create).toHaveBeenCalledWith({
        userId,
        productId,
      });
    });

    it('should throw RpcException when product not found', async () => {
      // Arrange
      const userId = 1;
      const productId = 999;
      productRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(service.addFavorite(userId, productId)).rejects.toThrow(
        RpcException,
      );
    });

    it('should throw RpcException when favorite already exists', async () => {
      // Arrange
      const userId = 1;
      const productId = 1;

      productRepository.findById.mockResolvedValue(mockProduct);
      favoriteRepository.findByUserAndProduct.mockResolvedValue(mockFavorite);

      // Act & Assert
      await expect(service.addFavorite(userId, productId)).rejects.toThrow(
        RpcException,
      );
    });
  });

  describe('removeFavorite', () => {
    it('should remove product from favorites', async () => {
      // Arrange
      const userId = 1;
      const productId = 1;

      favoriteRepository.findByUserAndProduct.mockResolvedValue(mockFavorite);
      favoriteRepository.delete.mockResolvedValue(undefined);

      // Act
      const result = await service.removeFavorite(userId, productId);

      // Assert
      expect(result).toEqual({ success: true });
      expect(favoriteRepository.delete).toHaveBeenCalledWith(userId, productId);
    });

    it('should throw RpcException when favorite not found', async () => {
      // Arrange
      const userId = 1;
      const productId = 999;

      favoriteRepository.findByUserAndProduct.mockResolvedValue(null);

      // Act & Assert
      await expect(service.removeFavorite(userId, productId)).rejects.toThrow(
        RpcException,
      );
    });
  });

  describe('isFavorite', () => {
    it('should return true when product is favorited', async () => {
      // Arrange
      const userId = 1;
      const productId = 1;

      favoriteRepository.findByUserAndProduct.mockResolvedValue(mockFavorite);

      // Act
      const result = await service.isFavorite(userId, productId);

      // Assert
      expect(result).toBe(true);
    });

    it('should return false when product is not favorited', async () => {
      // Arrange
      const userId = 1;
      const productId = 999;

      favoriteRepository.findByUserAndProduct.mockResolvedValue(null);

      // Act
      const result = await service.isFavorite(userId, productId);

      // Assert
      expect(result).toBe(false);
    });
  });
});
