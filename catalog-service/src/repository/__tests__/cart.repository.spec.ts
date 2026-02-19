import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DeleteResult } from 'typeorm';
import { CartRepository } from '../cart.repository';
import { CartEntity } from '../Cart.entity';

describe('CartRepository', () => {
  let repository: CartRepository;
  let typeOrmRepository: jest.Mocked<Repository<CartEntity>>;

  const mockCart: CartEntity = {
    id: 1,
    userId: 1,
    items: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  } as CartEntity;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CartRepository,
        {
          provide: getRepositoryToken(CartEntity),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    repository = module.get<CartRepository>(CartRepository);
    typeOrmRepository = module.get(getRepositoryToken(CartEntity));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findByUserId', () => {
    it('should return cart when found by user id', async () => {
      // Arrange
      const userId = 1;
      typeOrmRepository.findOne.mockResolvedValue(mockCart);

      // Act
      const result = await repository.findByUserId(userId);

      // Assert
      expect(result).toEqual(mockCart);
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { userId },
        relations: [
          'items',
          'items.product',
          'items.product.category',
          'items.product.images',
        ],
      });
    });

    it('should return null when cart not found', async () => {
      // Arrange
      const userId = 999;
      typeOrmRepository.findOne.mockResolvedValue(null);

      // Act
      const result = await repository.findByUserId(userId);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create a new cart entity', () => {
      // Arrange
      const cartData = { userId: 1 };
      typeOrmRepository.create.mockReturnValue(mockCart);

      // Act
      const result = repository.create(cartData);

      // Assert
      expect(result).toEqual(mockCart);
      expect(typeOrmRepository.create).toHaveBeenCalledWith(cartData);
    });
  });

  describe('save', () => {
    it('should save a cart entity', async () => {
      // Arrange
      typeOrmRepository.save.mockResolvedValue(mockCart);

      // Act
      const result = await repository.save(mockCart);

      // Assert
      expect(result).toEqual(mockCart);
      expect(typeOrmRepository.save).toHaveBeenCalledWith(mockCart);
    });
  });

  describe('deleteByUserId', () => {
    it('should delete cart by user id', async () => {
      // Arrange
      const userId = 1;
      const deleteResult: DeleteResult = { affected: 1, raw: [] };
      typeOrmRepository.delete.mockResolvedValue(deleteResult);

      // Act
      await repository.deleteByUserId(userId);

      // Assert
      expect(typeOrmRepository.delete).toHaveBeenCalledWith({ userId });
    });
  });
});
