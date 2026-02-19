import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { createRpcException } from '@shop/shared/server-index';
import { AddressRepository } from '../repository/address.repository';
import { AddressEntity } from '../repository/Address.entity';
import { CityService } from '../city/city.service';
import { CityRepository } from '../repository/city.repository';
import { CityEntity } from '../repository/City.entity';
import { CacheService } from '../cache/cache.service';

/**
 * Address service responsible for address data operations
 *
 * This service handles:
 * - Creating addresses
 * - Retrieving user addresses
 * - Finding addresses by ID
 *
 * Uses Repository Pattern for data access and standardized error handling.
 *
 * Caching:
 * - Addresses are cached with TTL of 1 hour (3600 seconds)
 * - Cache keys: 'address:{id}', 'addresses:user:{userId}'
 * - Cache is invalidated on address creation/update
 */
@Injectable()
export class AddressService {
  private readonly CACHE_TTL = 3600; // 1 hour in seconds

  constructor(
    private readonly addressRepository: AddressRepository,
    private readonly cityService: CityService,
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly cityRepository: CityRepository,
    private readonly cacheService: CacheService,
  ) {}

  /**
   * Creates a new address for a user
   *
   * @param userId - User ID
   * @param addressData - Address data
   * @returns Promise<AddressEntity> - Created address
   */
  async create(userId: number, addressData: {
    cityId: number;
    street: string;
    building: string;
    apartment?: string | null;
    postalCode?: string | null;
    label?: string | null;
    isDefault?: boolean;
  }): Promise<AddressEntity> {
    // Verify city exists
    await this.cityService.findById(addressData.cityId);

    // If this is set as default, unset other default addresses
    if (addressData.isDefault) {
      const existingDefault = await this.addressRepository.findDefaultByUserId(userId);
      if (existingDefault) {
        existingDefault.isDefault = false;
        await this.addressRepository.save(existingDefault);
        // Invalidate cache for the user whose default address was changed
        await this.invalidateUserAddressCache(existingDefault.userId, existingDefault.id);
      }
    }

    const address = this.addressRepository.create({
      userId,
      ...addressData,
    });

    const savedAddress = await this.addressRepository.save(address);

    // Invalidate cache for the user and the new address
    await this.invalidateUserAddressCache(userId, savedAddress.id);

    return savedAddress;
  }

  /**
   * Retrieves all addresses for a user
   *
   * Uses Redis cache to reduce database load for frequently accessed user addresses.
   *
   * @param userId - User ID
   * @returns Promise<AddressEntity[]> - Array of user's addresses
   */
  async findByUserId(userId: number): Promise<AddressEntity[]> {
    // Step 1: Try to get from cache
    const cacheKey = `addresses:user:${userId}`;
    const cached = await this.cacheService.getJSON<AddressEntity[]>(cacheKey);
    if (cached) {
      return cached;
    }

    // Step 2: Retrieve addresses from database
    const addresses = await this.addressRepository.findByUserId(userId);

    // Step 3: Cache the addresses
    await this.cacheService.setJSON(cacheKey, addresses, this.CACHE_TTL);

    // Step 4: Return addresses
    return addresses;
  }

  /**
   * Creates a new address with optional city creation in a single transaction
   *
   * This method creates a city (if provided) and an address in a single database transaction.
   * If city creation fails, the entire operation is rolled back.
   * If address creation fails after city creation, the city creation is also rolled back.
   *
   * @param userId - User ID
   * @param addressData - Address data
   * @param cityData - Optional city data to create if city doesn't exist
   * @returns Promise<{ address: AddressEntity; city: CityEntity }> - Created address and city
   * @throws {RpcException} - If city creation fails or address creation fails
   */
  async createWithCity(
    userId: number,
    addressData: {
      cityId?: number;
      street: string;
      building: string;
      apartment?: string | null;
      postalCode?: string | null;
      label?: string | null;
      isDefault?: boolean;
    },
    cityData?: {
      name: string;
      nameEn?: string | null;
      region?: string | null;
      postalCode?: string | null;
    },
  ): Promise<{ address: AddressEntity; city: CityEntity }> {
    // Use transaction to ensure atomicity
    return await this.dataSource.transaction(async (manager) => {
      let city: CityEntity;
      let finalCityId: number;

      // Step 1: Create or find city
      if (cityData) {
        // Check if city with same name already exists
        const existingCity = await manager.findOne(CityEntity, {
          where: { name: cityData.name, deleted: false },
        });

        if (existingCity) {
          city = existingCity;
          finalCityId = city.id;
        } else {
          // Create new city within transaction
          const newCity = manager.create(CityEntity, {
            name: cityData.name,
            nameEn: cityData.nameEn || null,
            region: cityData.region || null,
            postalCode: cityData.postalCode || null,
            deleted: false,
          });
          city = await manager.save(CityEntity, newCity);
          finalCityId = city.id;

          // Invalidate cache after transaction commits
          const cacheKey = 'cities:all';
          await this.cacheService.del(cacheKey);
        }
      } else if (addressData.cityId) {
        // Use existing city ID
        city = await manager.findOne(CityEntity, {
          where: { id: addressData.cityId, deleted: false },
        });
        if (!city) {
          throw new RpcException(createRpcException('CITY_NOT_FOUND'));
        }
        finalCityId = addressData.cityId;
      } else {
        // This should not happen if validation is correct, but handle it gracefully
        throw new RpcException(createRpcException('CITY_NOT_FOUND'));
      }

      // Step 2: If this is set as default, unset other default addresses
      let existingDefaultId: number | undefined;
      if (addressData.isDefault) {
        const existingDefault = await manager.findOne(AddressEntity, {
          where: { userId, isDefault: true },
        });
        if (existingDefault) {
          existingDefault.isDefault = false;
          await manager.save(AddressEntity, existingDefault);
          existingDefaultId = existingDefault.id;
        }
      }

      // Step 3: Create address within transaction
      const address = manager.create(AddressEntity, {
        userId,
        cityId: finalCityId,
        street: addressData.street,
        building: addressData.building,
        apartment: addressData.apartment || null,
        postalCode: addressData.postalCode || null,
        label: addressData.label || null,
        isDefault: addressData.isDefault || false,
      });

      const savedAddress = await manager.save(AddressEntity, address);

      // Invalidate cache after transaction commits
      // Invalidate user addresses list and new address
      await this.invalidateUserAddressCache(userId, savedAddress.id);
      // Also invalidate existing default address if it was changed
      if (existingDefaultId) {
        await this.cacheService.del(`address:${existingDefaultId}`);
      }

      return {
        address: savedAddress,
        city,
      };
    });
  }

  /**
   * Finds an address by its ID
   *
   * Uses Redis cache to reduce database load for frequently accessed addresses.
   *
   * @param id - Address ID
   * @param userId - User ID (for authorization)
   * @returns Promise<AddressEntity> - Address entity if found
   * @throws {RpcException} - If address is not found or doesn't belong to user
   */
  async findById(id: number, userId: number): Promise<AddressEntity> {
    // Step 1: Try to get from cache
    const cacheKey = `address:${id}`;
    const cached = await this.cacheService.getJSON<AddressEntity>(cacheKey);
    if (cached) {
      // Still validate user ownership even for cached data
      if (cached.userId !== userId) {
        throw new RpcException(createRpcException('ADDRESS_ACCESS_DENIED'));
      }
      return cached;
    }

    // Step 2: Search for address in database
    const address = await this.addressRepository.findById(id);
    if (!address) {
      throw new RpcException(createRpcException('ADDRESS_NOT_FOUND'));
    }
    if (address.userId !== userId) {
      throw new RpcException(createRpcException('ADDRESS_ACCESS_DENIED'));
    }

    // Step 3: Cache the address
    await this.cacheService.setJSON(cacheKey, address, this.CACHE_TTL);

    // Step 4: Return found address
    return address;
  }

  /**
   * Invalidates address-related cache entries for a user
   *
   * @param userId - User ID
   * @param addressId - Optional address ID to invalidate specific address cache
   */
  private async invalidateUserAddressCache(
    userId: number,
    addressId?: number,
  ): Promise<void> {
    const promises: Promise<number>[] = [
      this.cacheService.del(`addresses:user:${userId}`), // Invalidate user addresses list
    ];

    // Invalidate specific address cache if ID is provided
    if (addressId) {
      promises.push(this.cacheService.del(`address:${addressId}`));
    }

    await Promise.all(promises);
  }
}

