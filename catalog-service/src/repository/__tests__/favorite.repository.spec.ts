import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DeleteResult } from 'typeorm';
import { FavoriteRepository } from '../favorite.repository';
import { FavoriteEntity } from '@shop/shared/server-index';

describe('FavoriteRepository', () => {
  let repository: FavoriteRepository;
  let typeOrmRepository: jest.Mocked<Repository<FavoriteEntity>>;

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
        FavoriteRepository,
        {
          provide: getRepositoryToken(FavoriteEntity),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    repository = module.get<FavoriteRepository>(FavoriteRepository);
    typeOrmRepository = module.get(getRepositoryToken(FavoriteEntity));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findByUserId', () => {
    it('should return all favorites for a user', async () => {
      // Arrange
      const userId = 1;
      typeOrmRepository.find.mockResolvedValue(mockFavorites);

      // Act
      const result = await repository.findByUserId(userId);

      // Assert
      expect(result).toEqual(mockFavorites);
      expect(typeOrmRepository.find).toHaveBeenCalledWith({
        where: { userId },
        order: { createdAt: 'DESC' },
      });
    });

    it('should return empty array when no favorites exist', async () => {
      // Arrange
      const userId = 1;
      typeOrmRepository.find.mockResolvedValue([]);

      // Act
      const result = await repository.findByUserId(userId);

      // Assert
      expect(result).toEqual([]);
      expect(result.length).toBe(0);
    });
  });

  describe('findByUserAndProduct', () => {
    it('should return favorite when found', async () => {
      // Arrange
      const userId = 1;
      const productId = 1;
      typeOrmRepository.findOne.mockResolvedValue(mockFavorite);

      // Act
      const result = await repository.findByUserAndProduct(userId, productId);

      // Assert
      expect(result).toEqual(mockFavorite);
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { userId, productId },
      });
    });

    it('should return null when favorite not found', async () => {
      // Arrange
      const userId = 1;
      const productId = 999;
      typeOrmRepository.findOne.mockResolvedValue(null);

      // Act
      const result = await repository.findByUserAndProduct(userId, productId);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create a new favorite entity', () => {
      // Arrange
      const favoriteData = { userId: 1, productId: 1 };
      typeOrmRepository.create.mockReturnValue(mockFavorite);

      // Act
      const result = repository.create(favoriteData);

      // Assert
      expect(result).toEqual(mockFavorite);
      expect(typeOrmRepository.create).toHaveBeenCalledWith(favoriteData);
    });
  });

  describe('save', () => {
    it('should save a favorite entity', async () => {
      // Arrange
      typeOrmRepository.save.mockResolvedValue(mockFavorite);

      // Act
      const result = await repository.save(mockFavorite);

      // Assert
      expect(result).toEqual(mockFavorite);
      expect(typeOrmRepository.save).toHaveBeenCalledWith(mockFavorite);
    });
  });

  describe('delete', () => {
    it('should delete favorite by user id and product id', async () => {
      // Arrange
      const userId = 1;
      const productId = 1;
      const deleteResult: DeleteResult = { affected: 1, raw: [] };
      typeOrmRepository.delete.mockResolvedValue(deleteResult);

      // Act
      await repository.delete(userId, productId);

      // Assert
      expect(typeOrmRepository.delete).toHaveBeenCalledWith({
        userId,
        productId,
      });
    });
  });
});
