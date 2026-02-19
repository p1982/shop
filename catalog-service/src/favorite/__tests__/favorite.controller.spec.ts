import { Test, TestingModule } from '@nestjs/testing';
import { FavoriteController } from '../favorite.controller';
import { FavoriteService } from '../favorite.service';
import { FavoriteEntity } from '@shop/shared/server-index';

describe('FavoriteController', () => {
  let controller: FavoriteController;
  let favoriteService: jest.Mocked<FavoriteService>;

  const mockFavorite: FavoriteEntity = {
    id: 1,
    userId: 1,
    productId: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as FavoriteEntity;

  const mockFavorites: FavoriteEntity[] = [mockFavorite];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FavoriteController],
      providers: [
        {
          provide: FavoriteService,
          useValue: {
            getUserFavorites: jest.fn(),
            addFavorite: jest.fn(),
            removeFavorite: jest.fn(),
            isFavorite: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<FavoriteController>(FavoriteController);
    favoriteService = module.get(FavoriteService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getUserFavorites', () => {
    it('should return user favorites', async () => {
      // Arrange
      const params = { userId: 1 };
      favoriteService.getUserFavorites.mockResolvedValue(mockFavorites);

      // Act
      const result = await controller.getUserFavorites(params);

      // Assert
      expect(result).toEqual(mockFavorites);
      expect(favoriteService.getUserFavorites).toHaveBeenCalledWith(1);
    });
  });

  describe('addFavorite', () => {
    it('should add product to favorites', async () => {
      // Arrange
      const params = { userId: 1, productId: 1 };
      favoriteService.addFavorite.mockResolvedValue(mockFavorite);

      // Act
      const result = await controller.addFavorite(params);

      // Assert
      expect(result).toEqual(mockFavorite);
      expect(favoriteService.addFavorite).toHaveBeenCalledWith(1, 1);
    });
  });

  describe('removeFavorite', () => {
    it('should remove product from favorites', async () => {
      // Arrange
      const params = { userId: 1, productId: 1 };
      favoriteService.removeFavorite.mockResolvedValue({ success: true });

      // Act
      const result = await controller.removeFavorite(params);

      // Assert
      expect(result).toEqual({ success: true });
      expect(favoriteService.removeFavorite).toHaveBeenCalledWith(1, 1);
    });
  });

  describe('isFavorite', () => {
    it('should return true when product is favorited', async () => {
      // Arrange
      const params = { userId: 1, productId: 1 };
      favoriteService.isFavorite.mockResolvedValue(true);

      // Act
      const result = await controller.isFavorite(params);

      // Assert
      expect(result).toBe(true);
      expect(favoriteService.isFavorite).toHaveBeenCalledWith(1, 1);
    });

    it('should return false when product is not favorited', async () => {
      // Arrange
      const params = { userId: 1, productId: 999 };
      favoriteService.isFavorite.mockResolvedValue(false);

      // Act
      const result = await controller.isFavorite(params);

      // Assert
      expect(result).toBe(false);
    });
  });
});
