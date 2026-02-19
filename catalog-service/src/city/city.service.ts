import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { createRpcException } from '@shop/shared/server-index';
import { CityRepository } from '../repository/city.repository';
import { CityEntity } from '../repository/City.entity';
import { CacheService } from '../cache/cache.service';

/**
 * City service responsible for city data operations
 *
 * This service handles:
 * - Retrieving all available cities
 * - Finding cities by ID
 *
 * Uses Repository Pattern for data access and standardized error handling
 * through RpcException for consistent error responses across microservices.
 */
@Injectable()
export class CityService {
  private readonly CACHE_TTL = 7200; // 2 hours in seconds

  constructor(
    private readonly cityRepository: CityRepository,
    private readonly cacheService: CacheService,
  ) {}

  /**
   * Retrieves all available cities from the database
   *
   * Returns a list of all non-deleted cities. The list is ordered by name.
   * Returns an empty array if no cities exist.
   *
   * @returns Promise<CityEntity[]> - Array of all available city entities
   */
  async findAll(): Promise<CityEntity[]> {
    // Step 1: Try to get from cache
    const cacheKey = 'cities:all';
    const cached = await this.cacheService.getJSON<CityEntity[]>(cacheKey);
    if (cached) {
      return cached;
    }

    // Step 2: Retrieve all non-deleted cities from database
    const cities = await this.cityRepository.findAll();

    // Step 3: Cache the cities
    await this.cacheService.setJSON(cacheKey, cities, this.CACHE_TTL);

    // Step 4: Return cities
    return cities;
  }

  /**
   * Finds a city by its ID
   *
   * @param id - City ID to search for
   * @returns Promise<CityEntity> - City entity if found
   * @throws {RpcException} - If city with given ID is not found
   */
  async findById(id: number): Promise<CityEntity> {
    const city = await this.cityRepository.findById(id);
    if (!city) {
      throw new RpcException(createRpcException('CITY_NOT_FOUND'));
    }
    return city;
  }

  /**
   * Creates a new city
   *
   * @param cityData - City data (name is required, other fields optional)
   * @returns Promise<CityEntity> - Created city entity
   */
  async create(cityData: {
    name: string;
    nameEn?: string | null;
    region?: string | null;
    postalCode?: string | null;
  }): Promise<CityEntity> {
    // Check if city with same name already exists
    const existingCity = await this.cityRepository.findByName(cityData.name);
    if (existingCity) {
      return existingCity; // Return existing city instead of creating duplicate
    }

    // Create new city
    const city = this.cityRepository.create({
      name: cityData.name,
      nameEn: cityData.nameEn || null,
      region: cityData.region || null,
      postalCode: cityData.postalCode || null,
      deleted: false,
    });

    const savedCity = await this.cityRepository.save(city);

    // Invalidate cache
    const cacheKey = 'cities:all';
    await this.cacheService.del(cacheKey);

    return savedCity;
  }
}

