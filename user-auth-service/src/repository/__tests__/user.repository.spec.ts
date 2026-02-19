import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRepository } from '../user.repository';
import { UserEntity } from '../User.entity';

describe('UserRepository', () => {
  let repository: UserRepository;
  let typeOrmRepository: jest.Mocked<Repository<UserEntity>>;

  const mockUser: UserEntity = {
    id: 1,
    email: 'test@example.com',
    password: 'hashedPassword',
    name: 'Test User',
    createdAt: new Date(),
    updatedAt: new Date(),
  } as UserEntity;

  beforeEach(async () => {
    const mockTypeOrmRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserRepository,
        {
          provide: getRepositoryToken(UserEntity),
          useValue: mockTypeOrmRepository,
        },
      ],
    }).compile();

    repository = module.get<UserRepository>(UserRepository);
    typeOrmRepository = module.get(getRepositoryToken(UserEntity));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('findOne', () => {
    it('should find a user by query', async () => {
      // Arrange
      const query = { where: { email: 'test@example.com' } };
      typeOrmRepository.findOne.mockResolvedValue(mockUser);

      // Act
      const result = await repository.findOne(query);

      // Assert
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith(query);
      expect(result).toEqual(mockUser);
    });

    it('should return null when user not found', async () => {
      // Arrange
      const query = { where: { email: 'notfound@example.com' } };
      typeOrmRepository.findOne.mockResolvedValue(null);

      // Act
      const result = await repository.findOne(query);

      // Assert
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith(query);
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create a user entity', () => {
      // Arrange
      const userData = {
        email: 'new@example.com',
        password: 'hashedPassword',
        name: 'New User',
      };
      typeOrmRepository.create.mockReturnValue(mockUser);

      // Act
      const result = repository.create(userData);

      // Assert
      expect(typeOrmRepository.create).toHaveBeenCalledWith(userData);
      expect(result).toEqual(mockUser);
    });
  });

  describe('save', () => {
    it('should save a user entity', async () => {
      // Arrange
      typeOrmRepository.save.mockResolvedValue(mockUser);

      // Act
      const result = await repository.save(mockUser);

      // Assert
      expect(typeOrmRepository.save).toHaveBeenCalledWith(mockUser);
      expect(result).toEqual(mockUser);
    });
  });

  describe('findById', () => {
    it('should find a user by ID', async () => {
      // Arrange
      const userId = 1;
      typeOrmRepository.findOne.mockResolvedValue(mockUser);

      // Act
      const result = await repository.findById(userId);

      // Assert
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { id: userId },
      });
      expect(result).toEqual(mockUser);
    });

    it('should return null when user not found by ID', async () => {
      // Arrange
      const userId = 999;
      typeOrmRepository.findOne.mockResolvedValue(null);

      // Act
      const result = await repository.findById(userId);

      // Assert
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { id: userId },
      });
      expect(result).toBeNull();
    });
  });

  describe('updateRefreshToken', () => {
    it('should update refresh token hash for a user', async () => {
      // Arrange
      const userId = 1;
      const refreshTokenHash = 'hashedRefreshToken';

      // Act
      await repository.updateRefreshToken(userId, refreshTokenHash);

      // Assert
      expect(typeOrmRepository.update).toHaveBeenCalledWith(userId, {
        refreshTokenHash,
      });
    });
  });
});
