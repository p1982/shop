import apiInstance from '.';
import ApiServices from './abstract-api-services';
import { ENDPOINTS, AddressResponse, AddressesResponse, AddressCreateRequest } from '@shop/shared';

/**
 * Address Service
 * 
 * Handles all address-related API calls including:
 * - Creating new addresses for users
 * - Fetching all addresses for a user
 * - Fetching a single address by ID
 * 
 * All methods require user authentication.
 * 
 * @example
 * ```typescript
 * import addressService from '@/api/address-service';
 * 
 * // Create a new address
 * const address = await addressService.createAddress({
 *   userId: 1,
 *   cityId: 5,
 *   street: 'Main Street',
 *   building: '123',
 *   apartment: '4A',
 *   isDefault: true
 * });
 * ```
 */
class AddressService extends ApiServices {
  constructor() {
    super(apiInstance);
  }

  /**
   * Create a new address
   * 
   * Creates a new address for the authenticated user.
   * If `isDefault` is true, all other default addresses for the user will be unset.
   * 
   * @param data - Address creation data
   * @param data.userId - User ID (must match authenticated user)
   * @param data.cityId - City ID (must exist in database)
   * @param data.street - Street name
   * @param data.building - Building/house number
   * @param data.apartment - Optional apartment/unit number
   * @param data.postalCode - Optional postal code
   * @param data.label - Optional address label (e.g., "Home", "Work")
   * @param data.isDefault - Whether this is the default address
   * @returns Promise resolving to created address data
   * @throws Error if city not found or user not authenticated
   * 
   * @example
   * ```typescript
   * const address = await addressService.createAddress({
   *   userId: 1,
   *   cityId: 5,
   *   street: 'Main Street',
   *   building: '123',
   *   apartment: '4A',
   *   label: 'Home',
   *   isDefault: true
   * });
   * ```
   */
  async createAddress(data: AddressCreateRequest): Promise<AddressResponse> {
    return this.post(ENDPOINTS.ADDRESSES, data);
  }

  /**
   * Create a new address with optional city creation
   * 
   * Creates a new address for the authenticated user, optionally creating a city in the same transaction.
   * If city data is provided, the city will be created first, then the address.
   * Both operations are performed in a single database transaction - if one fails, both are rolled back.
   * 
   * @param data - Address creation data with optional city data
   * @param data.userId - User ID (must match authenticated user)
   * @param data.cityId - Optional city ID (if city already exists)
   * @param data.street - Street name
   * @param data.building - Building/house number
   * @param data.apartment - Optional apartment/unit number
   * @param data.postalCode - Optional postal code
   * @param data.label - Optional address label (e.g., "Home", "Work")
   * @param data.isDefault - Whether this is the default address
   * @param data.city - Optional city data to create if city doesn't exist
   * @returns Promise resolving to created address data
   * @throws Error if city creation fails or user not authenticated
   * 
   * @example
   * ```typescript
   * // Create address with new city
   * const address = await addressService.createAddressWithCity({
   *   userId: 1,
   *   street: 'Main Street',
   *   building: '123',
   *   city: { name: 'New City' },
   *   isDefault: true
   * });
   * 
   * // Create address with existing city
   * const address2 = await addressService.createAddressWithCity({
   *   userId: 1,
   *   cityId: 5,
   *   street: 'Main Street',
   *   building: '123'
   * });
   * ```
   */
  async createAddressWithCity(data: {
    userId: number;
    cityId?: number;
    street: string;
    building: string;
    apartment?: string | null;
    postalCode?: string | null;
    label?: string | null;
    isDefault?: boolean;
    city?: {
      name: string;
      nameEn?: string | null;
      region?: string | null;
      postalCode?: string | null;
    };
  }): Promise<AddressResponse> {
    return this.post(`${ENDPOINTS.ADDRESSES}/with-city`, data);
  }

  /**
   * Get all addresses for a user
   * 
   * Retrieves all addresses associated with a specific user.
   * Addresses are sorted by default status (default first) and creation date.
   * 
   * @param userId - User ID
   * @returns Promise resolving to list of user addresses
   * @throws Error if user not authenticated
   * 
   * @example
   * ```typescript
   * const addresses = await addressService.getUserAddresses(1);
   * console.log(addresses.data); // Array of addresses
   * ```
   */
  async getUserAddresses(userId: number): Promise<AddressesResponse> {
    const endpoint = ENDPOINTS.ADDRESSES_BY_USER.replace(':userId', userId.toString());
    return this.post(endpoint, { userId: userId.toString() });
  }

  /**
   * Get address by ID
   * 
   * Retrieves a specific address by its ID.
   * Requires both address ID and user ID for security.
   * 
   * @param id - Address ID
   * @param userId - User ID (must match address owner)
   * @returns Promise resolving to address data
   * @throws Error if address not found or user doesn't own the address
   * 
   * @example
   * ```typescript
   * const address = await addressService.getAddressById(123, 1);
   * console.log(address.data.street); // Street name
   * ```
   */
  async getAddressById(id: number, userId: number): Promise<AddressResponse> {
    const endpoint = ENDPOINTS.ADDRESS_BY_ID.replace(':id', id.toString());
    return this.post(endpoint, { id: id.toString(), userId });
  }
}

const addressService = new AddressService();

export default addressService;

