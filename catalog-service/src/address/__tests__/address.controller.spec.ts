import { Test, TestingModule } from '@nestjs/testing';
import { AddressController } from '../address.controller';
import { AddressService } from '../address.service';
import { AddressEntity } from '../../repository/Address.entity';
import { CityEntity } from '../../repository/City.entity';

describe('AddressController', () => {
  let controller: AddressController;
  let addressService: jest.Mocked<AddressService>;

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
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AddressController],
      providers: [
        {
          provide: AddressService,
          useValue: {
            create: jest.fn(),
            createWithCity: jest.fn(),
            findByUserId: jest.fn(),
            findById: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AddressController>(AddressController);
    addressService = module.get(AddressService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create address and return success response', async () => {
      // Arrange
      const params = {
        userId: 1,
        cityId: 1,
        street: 'Khreshchatyk',
        building: '1',
        apartment: '10',
        postalCode: '01001',
        label: 'Home',
        isDefault: false,
      };
      addressService.create.mockResolvedValue(mockAddress);

      // Act
      const result = await controller.create(params);

      // Assert
      expect(result).toEqual({
        success: true,
        data: mockAddress,
      });
      expect(addressService.create).toHaveBeenCalledWith(params.userId, {
        cityId: params.cityId,
        street: params.street,
        building: params.building,
        apartment: params.apartment,
        postalCode: params.postalCode,
        label: params.label,
        isDefault: params.isDefault,
      });
    });

    it('should handle optional fields', async () => {
      // Arrange
      const params = {
        userId: 1,
        cityId: 1,
        street: 'Test Street',
        building: '1',
      };
      addressService.create.mockResolvedValue(mockAddress);

      // Act
      const result = await controller.create(params);

      // Assert
      expect(result.success).toBe(true);
      expect(addressService.create).toHaveBeenCalledWith(params.userId, {
        cityId: params.cityId,
        street: params.street,
        building: params.building,
        apartment: undefined,
        postalCode: undefined,
        label: undefined,
        isDefault: undefined,
      });
    });
  });

  describe('createWithCity', () => {
    it('should create address with new city and return success response', async () => {
      // Arrange
      const params = {
        userId: 1,
        street: 'Test Street',
        building: '1',
        apartment: '10',
        postalCode: '01001',
        label: 'Home',
        isDefault: false,
        city: {
          name: 'New City',
          nameEn: 'New City EN',
          region: 'Region',
          postalCode: '12345',
        },
      };
      addressService.createWithCity.mockResolvedValue({
        address: mockAddress,
        city: mockCity,
      });

      // Act
      const result = await controller.createWithCity(params);

      // Assert
      expect(result).toEqual({
        success: true,
        data: mockAddress,
      });
      expect(addressService.createWithCity).toHaveBeenCalledWith(
        params.userId,
        {
          cityId: undefined,
          street: params.street,
          building: params.building,
          apartment: params.apartment,
          postalCode: params.postalCode,
          label: params.label,
          isDefault: params.isDefault,
        },
        params.city,
      );
    });

    it('should create address with existing cityId', async () => {
      // Arrange
      const params = {
        userId: 1,
        cityId: 1,
        street: 'Test Street',
        building: '1',
      };
      addressService.createWithCity.mockResolvedValue({
        address: mockAddress,
        city: mockCity,
      });

      // Act
      const result = await controller.createWithCity(params);

      // Assert
      expect(result.success).toBe(true);
      expect(addressService.createWithCity).toHaveBeenCalledWith(
        params.userId,
        {
          cityId: params.cityId,
          street: params.street,
          building: params.building,
          apartment: undefined,
          postalCode: undefined,
          label: undefined,
          isDefault: undefined,
        },
        undefined,
      );
    });

    it('should handle null optional fields', async () => {
      // Arrange
      const params = {
        userId: 1,
        street: 'Test Street',
        building: '1',
        apartment: null,
        postalCode: null,
        label: null,
        city: {
          name: 'New City',
        },
      };
      addressService.createWithCity.mockResolvedValue({
        address: mockAddress,
        city: mockCity,
      });

      // Act
      const result = await controller.createWithCity(params);

      // Assert
      expect(result.success).toBe(true);
      expect(addressService.createWithCity).toHaveBeenCalledWith(
        params.userId,
        {
          cityId: undefined,
          street: params.street,
          building: params.building,
          apartment: null,
          postalCode: null,
          label: null,
          isDefault: undefined,
        },
        params.city,
      );
    });
  });

  describe('findByUserId', () => {
    it('should return user addresses', async () => {
      // Arrange
      const params = { userId: 1 };
      const addresses = [mockAddress, { ...mockAddress, id: 2 }];
      addressService.findByUserId.mockResolvedValue(addresses);

      // Act
      const result = await controller.findByUserId(params);

      // Assert
      expect(result).toEqual({
        success: true,
        data: addresses,
      });
      expect(addressService.findByUserId).toHaveBeenCalledWith(params.userId);
    });

    it('should return empty array when user has no addresses', async () => {
      // Arrange
      const params = { userId: 1 };
      addressService.findByUserId.mockResolvedValue([]);

      // Act
      const result = await controller.findByUserId(params);

      // Assert
      expect(result).toEqual({
        success: true,
        data: [],
      });
    });
  });

  describe('findById', () => {
    it('should return address by id', async () => {
      // Arrange
      const params = { id: 1, userId: 1 };
      addressService.findById.mockResolvedValue(mockAddress);

      // Act
      const result = await controller.findById(params);

      // Assert
      expect(result).toEqual({
        success: true,
        data: mockAddress,
      });
      expect(addressService.findById).toHaveBeenCalledWith(
        params.id,
        params.userId,
      );
    });
  });
});

