import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryRepository } from '../category.repository';
import { CategoryEntity } from '../Category.entity';

describe('CategoryRepository', () => {
  let repository: CategoryRepository;
  let typeOrmRepository: jest.Mocked<Repository<CategoryEntity>>;

  const mockCategory: CategoryEntity = {
    id: 1,
    title: 'Чоловічий одяг',
    deleted: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  } as CategoryEntity;

  const mockDeletedCategory: CategoryEntity = {
    id: 2,
    title: 'Deleted Category',
    deleted: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  } as CategoryEntity;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoryRepository,
        {
          provide: getRepositoryToken(CategoryEntity),
          useValue: {
            findOne: jest.fn(),
            find: jest.fn(),
          },
        },
      ],
    }).compile();

    repository = module.get<CategoryRepository>(CategoryRepository);
    typeOrmRepository = module.get(getRepositoryToken(CategoryEntity));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findByName', () => {
    it('should return a category when found by title', async () => {
      // Arrange
      const title = 'Чоловічий одяг';
      typeOrmRepository.findOne.mockResolvedValue(mockCategory);

      // Act
      const result = await repository.findByName(title);

      // Assert
      expect(result).toEqual(mockCategory);
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { title },
      });
      expect(typeOrmRepository.findOne).toHaveBeenCalledTimes(1);
    });

    it('should return null when category not found', async () => {
      // Arrange
      const title = 'NonExistent';
      typeOrmRepository.findOne.mockResolvedValue(null);

      // Act
      const result = await repository.findByName(title);

      // Assert
      expect(result).toBeNull();
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { title },
      });
    });

    it('should return deleted category when searching by name', async () => {
      // Arrange
      const title = 'Deleted Category';
      typeOrmRepository.findOne.mockResolvedValue(mockDeletedCategory);

      // Act
      const result = await repository.findByName(title);

      // Assert
      expect(result).toEqual(mockDeletedCategory);
      expect(result?.deleted).toBe(true);
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { title },
      });
    });

    it('should perform case-sensitive search', async () => {
      // Arrange
      const title = 'чоловічий одяг'; // lowercase
      typeOrmRepository.findOne.mockResolvedValue(null);

      // Act
      const result = await repository.findByName(title);

      // Assert
      expect(result).toBeNull();
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { title: 'чоловічий одяг' },
      });
    });

    it('should handle database errors', async () => {
      // Arrange
      const title = 'Чоловічий одяг';
      const error = new Error('Database connection error');
      typeOrmRepository.findOne.mockRejectedValue(error);

      // Act & Assert
      await expect(repository.findByName(title)).rejects.toThrow(
        'Database connection error',
      );
    });
  });

  describe('findAll', () => {
    it('should return all non-deleted categories', async () => {
      // Arrange
      const mockCategories: CategoryEntity[] = [
        mockCategory,
        {
          id: 3,
          title: 'Взуття',
          deleted: false,
          createdAt: new Date('2024-01-02'),
          updatedAt: new Date('2024-01-02'),
        } as CategoryEntity,
      ];
      typeOrmRepository.find.mockResolvedValue(mockCategories);

      // Act
      const result = await repository.findAll();

      // Assert
      expect(result).toEqual(mockCategories);
      expect(result.length).toBe(2);
      expect(result.every((cat) => !cat.deleted)).toBe(true);
      expect(typeOrmRepository.find).toHaveBeenCalledWith({
        where: { deleted: false },
      });
      expect(typeOrmRepository.find).toHaveBeenCalledTimes(1);
    });

    it('should return empty array when no categories exist', async () => {
      // Arrange
      typeOrmRepository.find.mockResolvedValue([]);

      // Act
      const result = await repository.findAll();

      // Assert
      expect(result).toEqual([]);
      expect(result.length).toBe(0);
      expect(typeOrmRepository.find).toHaveBeenCalledWith({
        where: { deleted: false },
      });
    });

    it('should filter out deleted categories', async () => {
      // Arrange
      const activeCategories: CategoryEntity[] = [mockCategory];
      typeOrmRepository.find.mockResolvedValue(activeCategories);

      // Act
      const result = await repository.findAll();

      // Assert
      expect(result).toEqual(activeCategories);
      expect(result.length).toBe(1);
      expect(result[0].deleted).toBe(false);
      expect(typeOrmRepository.find).toHaveBeenCalledWith({
        where: { deleted: false },
      });
    });

    it('should handle database errors', async () => {
      // Arrange
      const error = new Error('Database query error');
      typeOrmRepository.find.mockRejectedValue(error);

      // Act & Assert
      await expect(repository.findAll()).rejects.toThrow(
        'Database query error',
      );
    });

    it('should return categories in correct order', async () => {
      // Arrange
      const mockCategories: CategoryEntity[] = [
        {
          id: 1,
          title: 'First',
          deleted: false,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        } as CategoryEntity,
        {
          id: 2,
          title: 'Second',
          deleted: false,
          createdAt: new Date('2024-01-02'),
          updatedAt: new Date('2024-01-02'),
        } as CategoryEntity,
      ];
      typeOrmRepository.find.mockResolvedValue(mockCategories);

      // Act
      const result = await repository.findAll();

      // Assert
      expect(result).toEqual(mockCategories);
      expect(result[0].title).toBe('First');
      expect(result[1].title).toBe('Second');
    });
  });
});

