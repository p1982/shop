import apiInstance from '.';
import ApiServices from './abstract-api-services';
import { ENDPOINTS, CitiesResponse, CityResponse } from '@shop/shared';

/**
 * City Service
 * 
 * Handles all city-related API calls including:
 * - Fetching all cities
 * - Fetching a single city by ID
 * - Creating new cities
 * 
 * @example
 * ```typescript
 * import cityService from '@/api/city-service';
 * 
 * // Get all cities
 * const cities = await cityService.getCities();
 * 
 * // Create a new city
 * const city = await cityService.createCity({
 *   name: 'Kyiv',
 *   nameEn: 'Kiev',
 *   region: 'Kyiv Oblast'
 * });
 * ```
 */
class CityService extends ApiServices {
  constructor() {
    super(apiInstance);
  }

  /**
   * Get all cities
   * 
   * Retrieves a list of all available cities in the system.
   * Typically used for address forms and location selection.
   * 
   * @returns Promise resolving to list of cities
   * 
   * @example
   * ```typescript
   * const response = await cityService.getCities();
   * console.log(response.data); // Array of cities
   * ```
   */
  async getCities(): Promise<CitiesResponse> {
    return this.get(ENDPOINTS.CITIES);
  }

  /**
   * Get city by ID
   * 
   * Retrieves a specific city by its unique identifier.
   * 
   * @param id - City ID
   * @returns Promise resolving to city data
   * @throws Error if city not found
   * 
   * @example
   * ```typescript
   * const city = await cityService.getCityById(5);
   * console.log(city.data.name); // City name
   * ```
   */
  async getCityById(id: number): Promise<CityResponse> {
    const endpoint = ENDPOINTS.CITY_BY_ID.replace(':id', id.toString());
    return this.post(endpoint, { id: id.toString() });
  }

  /**
   * Create a new city
   * 
   * Creates a new city in the database.
   * Typically used by administrators to add new delivery locations.
   * 
   * @param data - City creation data
   * @param data.name - City name (required)
   * @param data.nameEn - Optional English name
   * @param data.region - Optional region/oblast name
   * @param data.postalCode - Optional postal code
   * @returns Promise resolving to created city data
   * 
   * @example
   * ```typescript
   * const city = await cityService.createCity({
   *   name: 'Lviv',
   *   nameEn: 'Lviv',
   *   region: 'Lviv Oblast',
   *   postalCode: '79000'
   * });
   * ```
   */
  async createCity(data: {
    name: string;
    nameEn?: string | null;
    region?: string | null;
    postalCode?: string | null;
  }): Promise<CityResponse> {
    return this.post(ENDPOINTS.CITY_CREATE, data);
  }
}

const cityService = new CityService();

export default cityService;

