import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProviderRepository } from '../provider.repository';
import { ProviderEntity } from '../Provider.entity';

describe('ProviderRepository', () => {
  let repository: ProviderRepository;
  let typeOrmRepository: jest.Mocked<Repository<ProviderEntity>>;

  const mockProvider: ProviderEntity = {
    id: 1,
    providerId: 'google123',
    providerType: 'google',
    userId: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as ProviderEntity;

  beforeEach(async () => {
    const mockTypeOrmRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProviderRepository,
        {
          provide: getRepositoryToken(ProviderEntity),
          useValue: mockTypeOrmRepository,
        },
      ],
    }).compile();

    repository = module.get<ProviderRepository>(ProviderRepository);
    typeOrmRepository = module.get(getRepositoryToken(ProviderEntity));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('findOne', () => {
    it('should find a provider by query', async () => {
      // Arrange
      const query = {
        where: { providerId: 'google123', providerType: 'google' },
      };
      typeOrmRepository.findOne.mockResolvedValue(mockProvider);

      // Act
      const result = await repository.findOne(query);

      // Assert
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith(query);
      expect(result).toEqual(mockProvider);
    });

    it('should return null when provider not found', async () => {
      // Arrange
      const query = {
        where: { providerId: 'notfound', providerType: 'google' },
      };
      typeOrmRepository.findOne.mockResolvedValue(null);

      // Act
      const result = await repository.findOne(query);

      // Assert
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith(query);
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create a provider entity', () => {
      // Arrange
      const providerData = {
        providerId: 'google123',
        providerType: 'google' as const,
        userId: 1,
      };
      typeOrmRepository.create.mockReturnValue(mockProvider);

      // Act
      const result = repository.create(providerData);

      // Assert
      expect(typeOrmRepository.create).toHaveBeenCalledWith(providerData);
      expect(result).toEqual(mockProvider);
    });
  });

  describe('save', () => {
    it('should save a provider entity', async () => {
      // Arrange
      typeOrmRepository.save.mockResolvedValue(mockProvider);

      // Act
      const result = await repository.save(mockProvider);

      // Assert
      expect(typeOrmRepository.save).toHaveBeenCalledWith(mockProvider);
      expect(result).toEqual(mockProvider);
    });
  });

  describe('findById', () => {
    it('should find a provider by ID', async () => {
      // Arrange
      const providerId = 1;
      typeOrmRepository.findOne.mockResolvedValue(mockProvider);

      // Act
      const result = await repository.findById(providerId);

      // Assert
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { id: providerId },
      });
      expect(result).toEqual(mockProvider);
    });

    it('should return null when provider not found by ID', async () => {
      // Arrange
      const providerId = 999;
      typeOrmRepository.findOne.mockResolvedValue(null);

      // Act
      const result = await repository.findById(providerId);

      // Assert
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { id: providerId },
      });
      expect(result).toBeNull();
    });
  });
});
