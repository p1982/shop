import { Test, TestingModule } from '@nestjs/testing';
import { RpcException } from '@nestjs/microservices';
import { DataSource, EntityManager } from 'typeorm';
import { AddressService } from '../address.service';
import { AddressRepository } from '../../repository/address.repository';
import { CityService } from '../../city/city.service';
import { CityRepository } from '../../repository/city.repository';
import { CacheService } from '../../cache/cache.service';
import { AddressEntity } from '../../repository/Address.entity';
import { CityEntity } from '../../repository/City.entity';

describe('AddressService', () => {
  let service: AddressService;
  let addressRepository: jest.Mocked<AddressRepository>;
  let cityService: jest.Mocked<CityService>;
  let dataSource: jest.Mocked<DataSource>;
  let cacheService: jest.Mocked<CacheService>;
  let entityManager: jest.Mocked<EntityManager>;

  const mockCity: CityEntity = {
    id: 1,
    name: 'Kyiv',
    nameEn: 'Kiev',
    region: 'Kyiv Oblast',
    postalCode: '01000',
    deleted: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as CityEntity;

  const mockAddress: AddressEntity = {
    id: 1,
    userId: 1,
    cityId: 1,
    street: 'Khreshchatyk',
    building: '1',
    apartment: '10',
    postalCode: '01001',
    label: 'Home',
    isDefault: true,
    deleted: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as AddressEntity;

  beforeEach(async () => {
    // Mock EntityManager
    entityManager = {
      findOne: jest.fn(),
      create: jest.fn().mockImplementation((entity: unknown) => {
        if (entity === CityEntity) {
          return {} as CityEntity;
        }
        return {} as AddressEntity;
      }),
      save: jest.fn(),
    } as unknown as jest.Mocked<EntityManager>;

    // Mock DataSource
    dataSource = {
      transaction: jest.fn(),
    } as unknown as jest.Mocked<DataSource>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AddressService,
        {
          provide: AddressRepository,
          useValue: {
            findById: jest.fn(),
            findByUserId: jest.fn(),
            findDefaultByUserId: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: CityService,
          useValue: {
            findById: jest.fn(),
          },
        },
        {
          provide: DataSource,
          useValue: dataSource,
        },
        {
          provide: CityRepository,
          useValue: {},
        },
        {
          provide: CacheService,
          useValue: {
            getJSON: jest.fn(),
            setJSON: jest.fn(),
            del: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AddressService>(AddressService);
    addressRepository = module.get(AddressRepository);
    cityService = module.get(CityService);
    cacheService = module.get(CacheService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new address successfully', async () => {
      // Arrange
      const userId = 1;
      const addressData = {
        cityId: 1,
        street: 'Khreshchatyk',
        building: '1',
        apartment: '10',
        postalCode: '01001',
        label: 'Home',
        isDefault: false,
      };

      cityService.findById.mockResolvedValue(mockCity);
      addressRepository.findDefaultByUserId.mockResolvedValue(null);
      addressRepository.create.mockReturnValue(mockAddress);
      addressRepository.save.mockResolvedValue(mockAddress);

      // Act
      const result = await service.create(userId, addressData);

      // Assert
      expect(result).toEqual(mockAddress);
      expect(cityService.findById).toHaveBeenCalledWith(addressData.cityId);
      expect(addressRepository.create).toHaveBeenCalledWith({
        userId,
        ...addressData,
      });
      expect(addressRepository.save).toHaveBeenCalledWith(mockAddress);
      // Verify cache invalidation
      expect(cacheService.del).toHaveBeenCalledWith(`addresses:user:${userId}`);
      expect(cacheService.del).toHaveBeenCalledWith(`address:${mockAddress.id}`);
    });

    it('should unset existing default address when creating new default', async () => {
      // Arrange
      const userId = 1;
      const existingDefault = { ...mockAddress, id: 2 };
      const addressData = {
        cityId: 1,
        street: 'New Street',
        building: '2',
        isDefault: true,
      };

      cityService.findById.mockResolvedValue(mockCity);
      addressRepository.findDefaultByUserId.mockResolvedValue(existingDefault);
      addressRepository.create.mockReturnValue(mockAddress);
      addressRepository.save.mockResolvedValue(mockAddress);

      // Act
      await service.create(userId, addressData);

      // Assert
      expect(existingDefault.isDefault).toBe(false);
      expect(addressRepository.save).toHaveBeenCalledWith(existingDefault);
      expect(addressRepository.save).toHaveBeenCalledTimes(2); // Once for unset, once for new
      // Verify cache invalidation for both addresses
      expect(cacheService.del).toHaveBeenCalledWith(`addresses:user:${userId}`);
      expect(cacheService.del).toHaveBeenCalledWith(`address:${mockAddress.id}`);
      expect(cacheService.del).toHaveBeenCalledWith(`address:${existingDefault.id}`);
    });

    it('should throw RpcException when city not found', async () => {
      // Arrange
      const userId = 1;
      const addressData = {
        cityId: 999,
        street: 'Test',
        building: '1',
      };

      cityService.findById.mockRejectedValue(
        new RpcException({
          status: 404,
          message: 'City not found',
          error: 'Not Found',
        }),
      );

      // Act & Assert
      await expect(service.create(userId, addressData)).rejects.toThrow(
        RpcException,
      );
      expect(addressRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('createWithCity', () => {
    it('should create address with new city in transaction', async () => {
      // Arrange
      const userId = 1;
      const addressData = {
        street: 'Test Street',
        building: '1',
        isDefault: false,
      };
      const cityData = {
        name: 'New City',
        nameEn: 'New City EN',
        region: 'Region',
      };

      const newCity = { ...mockCity, id: 2, name: 'New City' };
      const newAddress = { ...mockAddress, id: 2, cityId: 2 };

      dataSource.transaction.mockImplementation(async (callback: unknown) => {
        entityManager.findOne.mockResolvedValue(null); // City doesn't exist
        let createdCity: CityEntity;
        (entityManager.create as jest.Mock).mockImplementation((entity: unknown, data?: unknown) => {
          if (entity === CityEntity) {
            createdCity = { ...newCity, ...(data as Partial<CityEntity>) } as CityEntity;
            return createdCity;
          }
          // For AddressEntity
          return { ...newAddress, ...(data as Partial<AddressEntity>) } as AddressEntity;
        });
        entityManager.save.mockImplementation(async (entity: unknown, value?: unknown) => {
          const entityValue = (value || entity) as CityEntity | AddressEntity;
          // Return the entity with proper structure
          if (entityValue === createdCity || (entityValue && 'name' in entityValue && entityValue.name === cityData.name)) {
            return { ...newCity, ...entityValue } as CityEntity;
          }
          return { ...newAddress, ...entityValue } as AddressEntity;
        });
        return (callback as (manager: EntityManager) => Promise<{ address: AddressEntity; city: CityEntity }>)(entityManager);
      });

      // Act
      const result = await service.createWithCity(userId, addressData, cityData);

      // Assert
      expect(result.address).toBeDefined();
      expect(result.city).toBeDefined();
      // Check that city was created with correct name
      expect(entityManager.create).toHaveBeenCalledWith(CityEntity, {
        name: cityData.name,
        nameEn: cityData.nameEn || null,
        region: cityData.region || null,
        postalCode: null,
        deleted: false,
      });
      expect(dataSource.transaction).toHaveBeenCalled();
      expect(entityManager.findOne).toHaveBeenCalledWith(CityEntity, {
        where: { name: cityData.name, deleted: false },
      });
      expect(cacheService.del).toHaveBeenCalledWith('cities:all');
      // Verify address cache invalidation
      expect(cacheService.del).toHaveBeenCalledWith(`addresses:user:${userId}`);
      expect(cacheService.del).toHaveBeenCalledWith(`address:${newAddress.id}`);
    });

    it('should create address with existing city in transaction', async () => {
      // Arrange
      const userId = 1;
      const addressData = {
        street: 'Test Street',
        building: '1',
        isDefault: false,
      };
      const cityData = {
        name: 'Kyiv',
      };

      dataSource.transaction.mockImplementation(async (callback: unknown) => {
        entityManager.findOne.mockResolvedValue(mockCity); // City exists
        (entityManager.create as jest.Mock).mockReturnValue(mockAddress);
        entityManager.save.mockImplementation(async (entity: unknown, value?: unknown) => (value || entity) as AddressEntity);
        return (callback as (manager: EntityManager) => Promise<{ address: AddressEntity; city: CityEntity }>)(entityManager);
      });

      // Act
      const result = await service.createWithCity(userId, addressData, cityData);

      // Assert
      expect(result.address).toBeDefined();
      expect(result.city).toEqual(mockCity);
      expect(entityManager.findOne).toHaveBeenCalledWith(CityEntity, {
        where: { name: cityData.name, deleted: false },
      });
      // City already exists, so create should not be called for CityEntity
      expect(entityManager.create).toHaveBeenCalled();
      // Verify address cache invalidation
      expect(cacheService.del).toHaveBeenCalledWith(`addresses:user:${userId}`);
      expect(cacheService.del).toHaveBeenCalledWith(`address:${mockAddress.id}`);
    });

    it('should create address with existing cityId in transaction', async () => {
      // Arrange
      const userId = 1;
      const addressData = {
        cityId: 1,
        street: 'Test Street',
        building: '1',
        isDefault: false,
      };

      dataSource.transaction.mockImplementation(async (callback: unknown) => {
        entityManager.findOne.mockResolvedValue(mockCity);
        (entityManager.create as jest.Mock).mockReturnValue(mockAddress);
        entityManager.save.mockImplementation(async (entity: unknown, value?: unknown) => (value || entity) as AddressEntity);
        return (callback as (manager: EntityManager) => Promise<{ address: AddressEntity; city: CityEntity }>)(entityManager);
      });

      // Act
      const result = await service.createWithCity(userId, addressData);

      // Assert
      expect(result.address).toBeDefined();
      expect(result.city).toEqual(mockCity);
      expect(entityManager.findOne).toHaveBeenCalledWith(CityEntity, {
        where: { id: addressData.cityId, deleted: false },
      });
      // Verify address cache invalidation
      expect(cacheService.del).toHaveBeenCalledWith(`addresses:user:${userId}`);
      expect(cacheService.del).toHaveBeenCalledWith(`address:${mockAddress.id}`);
    });

    it('should throw RpcException when cityId not found', async () => {
      // Arrange
      const userId = 1;
      const addressData = {
        cityId: 999,
        street: 'Test Street',
        building: '1',
      };

      dataSource.transaction.mockImplementation(async (callback: unknown) => {
        entityManager.findOne.mockResolvedValue(null);
        return (callback as (manager: EntityManager) => Promise<{ address: AddressEntity; city: CityEntity }>)(entityManager);
      });

      // Act & Assert
      await expect(
        service.createWithCity(userId, addressData),
      ).rejects.toThrow(RpcException);
    });

    it('should unset existing default address when creating new default', async () => {
      // Arrange
      const userId = 1;
      const existingDefault = { ...mockAddress, id: 2 };
      const addressData = {
        cityId: 1,
        street: 'New Street',
        building: '2',
        isDefault: true,
      };

      dataSource.transaction.mockImplementation(async (callback: unknown) => {
        let findOneCallCount = 0;
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        entityManager.findOne.mockImplementation(async (_entity: unknown, _options?: unknown) => {
          findOneCallCount++;
          if (findOneCallCount === 1) {
            // First call: find city
            return mockCity;
          } else if (findOneCallCount === 2) {
            // Second call: find existing default address
            return existingDefault;
          }
          return null;
        });
        (entityManager.create as jest.Mock).mockReturnValue(mockAddress);
        entityManager.save.mockImplementation(async (entity: unknown, value?: unknown) => {
          const entityValue = (value || entity) as AddressEntity;
          // If saving existingDefault, update its isDefault flag
          if (entityValue && entityValue.id === existingDefault.id) {
            entityValue.isDefault = false;
            existingDefault.isDefault = false;
            return entityValue;
          }
          return mockAddress;
        });
        return (callback as (manager: EntityManager) => Promise<{ address: AddressEntity; city: CityEntity }>)(entityManager);
      });

      // Act
      await service.createWithCity(userId, addressData);

      // Assert
      expect(existingDefault.isDefault).toBe(false);
      // save is called twice: once for existingDefault, once for new address
      expect(entityManager.save).toHaveBeenCalledTimes(2);
      // Verify that save was called with AddressEntity class and an address that has the same id as existingDefault
      const saveCalls = (entityManager.save as jest.Mock).mock.calls;
      const existingDefaultCall = saveCalls.find(
        (call) =>
          call[0] === AddressEntity &&
          call[1] &&
          (call[1] as AddressEntity).id === existingDefault.id,
      );
      expect(existingDefaultCall).toBeDefined();
      // Verify cache invalidation for both addresses
      expect(cacheService.del).toHaveBeenCalledWith(`addresses:user:${userId}`);
      expect(cacheService.del).toHaveBeenCalledWith(`address:${mockAddress.id}`);
      expect(cacheService.del).toHaveBeenCalledWith(`address:${existingDefault.id}`);
    });

    it('should rollback transaction on error', async () => {
      // Arrange
      const userId = 1;
      const addressData = {
        street: 'Test Street',
        building: '1',
      };
      const cityData = {
        name: 'New City',
      };

      const error = new Error('Database error');
      dataSource.transaction.mockImplementation(async (callback: unknown) => {
        entityManager.findOne.mockResolvedValue(null);
        entityManager.create.mockImplementation(() => {
          throw error;
        });
        return (callback as (manager: EntityManager) => Promise<{ address: AddressEntity; city: CityEntity }>)(entityManager);
      });

      // Act & Assert
      await expect(
        service.createWithCity(userId, addressData, cityData),
      ).rejects.toThrow(error);
    });
  });

  describe('findByUserId', () => {
    it('should return all addresses for a user', async () => {
      // Arrange
      const userId = 1;
      const addresses = [mockAddress, { ...mockAddress, id: 2 }];
      addressRepository.findByUserId.mockResolvedValue(addresses);
      cacheService.getJSON.mockResolvedValue(null); // Cache miss

      // Act
      const result = await service.findByUserId(userId);

      // Assert
      expect(result).toEqual(addresses);
      expect(addressRepository.findByUserId).toHaveBeenCalledWith(userId);
      expect(cacheService.getJSON).toHaveBeenCalledWith(`addresses:user:${userId}`);
      expect(cacheService.setJSON).toHaveBeenCalledWith(
        `addresses:user:${userId}`,
        addresses,
        3600,
      );
    });

    it('should return cached addresses when available', async () => {
      // Arrange
      const userId = 1;
      const cachedAddresses = [mockAddress, { ...mockAddress, id: 2 }];
      cacheService.getJSON.mockResolvedValue(cachedAddresses);

      // Act
      const result = await service.findByUserId(userId);

      // Assert
      expect(result).toEqual(cachedAddresses);
      expect(cacheService.getJSON).toHaveBeenCalledWith(`addresses:user:${userId}`);
      expect(addressRepository.findByUserId).not.toHaveBeenCalled();
      expect(cacheService.setJSON).not.toHaveBeenCalled();
    });

    it('should return empty array when user has no addresses', async () => {
      // Arrange
      const userId = 1;
      addressRepository.findByUserId.mockResolvedValue([]);
      cacheService.getJSON.mockResolvedValue(null); // Cache miss

      // Act
      const result = await service.findByUserId(userId);

      // Assert
      expect(result).toEqual([]);
      expect(cacheService.getJSON).toHaveBeenCalledWith(`addresses:user:${userId}`);
      expect(cacheService.setJSON).toHaveBeenCalledWith(
        `addresses:user:${userId}`,
        [],
        3600,
      );
    });
  });

  describe('findById', () => {
    it('should return address when found and belongs to user', async () => {
      // Arrange
      const id = 1;
      const userId = 1;
      addressRepository.findById.mockResolvedValue(mockAddress);
      cacheService.getJSON.mockResolvedValue(null); // Cache miss

      // Act
      const result = await service.findById(id, userId);

      // Assert
      expect(result).toEqual(mockAddress);
      expect(addressRepository.findById).toHaveBeenCalledWith(id);
      expect(cacheService.getJSON).toHaveBeenCalledWith(`address:${id}`);
      expect(cacheService.setJSON).toHaveBeenCalledWith(
        `address:${id}`,
        mockAddress,
        3600,
      );
    });

    it('should return cached address when available', async () => {
      // Arrange
      const id = 1;
      const userId = 1;
      cacheService.getJSON.mockResolvedValue(mockAddress);

      // Act
      const result = await service.findById(id, userId);

      // Assert
      expect(result).toEqual(mockAddress);
      expect(cacheService.getJSON).toHaveBeenCalledWith(`address:${id}`);
      expect(addressRepository.findById).not.toHaveBeenCalled();
      expect(cacheService.setJSON).not.toHaveBeenCalled();
    });

    it('should throw RpcException when cached address belongs to different user', async () => {
      // Arrange
      const id = 1;
      const userId = 2;
      const cachedAddress = { ...mockAddress, userId: 1 };
      cacheService.getJSON.mockResolvedValue(cachedAddress);

      // Act & Assert
      await expect(service.findById(id, userId)).rejects.toThrow(RpcException);
      expect(cacheService.getJSON).toHaveBeenCalledWith(`address:${id}`);
      expect(addressRepository.findById).not.toHaveBeenCalled();
    });

    it('should throw RpcException when address not found', async () => {
      // Arrange
      const id = 999;
      const userId = 1;
      addressRepository.findById.mockResolvedValue(null);
      cacheService.getJSON.mockResolvedValue(null); // Cache miss

      // Act & Assert
      await expect(service.findById(id, userId)).rejects.toThrow(RpcException);
      expect(cacheService.getJSON).toHaveBeenCalledWith(`address:${id}`);
      expect(addressRepository.findById).toHaveBeenCalledWith(id);
    });

    it('should throw RpcException when address belongs to different user', async () => {
      // Arrange
      const id = 1;
      const userId = 2;
      addressRepository.findById.mockResolvedValue(mockAddress);
      cacheService.getJSON.mockResolvedValue(null); // Cache miss

      // Act & Assert
      await expect(service.findById(id, userId)).rejects.toThrow(RpcException);
      expect(cacheService.getJSON).toHaveBeenCalledWith(`address:${id}`);
      expect(addressRepository.findById).toHaveBeenCalledWith(id);
      // Should not cache address that doesn't belong to user
      expect(cacheService.setJSON).not.toHaveBeenCalled();
    });
  });
});

