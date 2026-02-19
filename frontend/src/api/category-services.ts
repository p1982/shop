import apiInstance from '.';
import ApiServices from './abstract-api-services';
import { ENDPOINTS, CategoryResponse } from '@shop/shared';

/**
 * Category Service
 * 
 * Handles all category-related API calls including:
 * - Fetching all categories
 * - Fetching a single category by ID (not implemented in backend)
 * 
 * @example
 * ```typescript
 * import categoryService from '@/api/category-services';
 * 
 * // Get all categories
 * const categories = await categoryService.getCategories();
 * ```
 */
class CategoryService extends ApiServices {
  constructor() {
    super(apiInstance);
  }

  /**
   * Get all categories
   * 
   * Retrieves a list of all available product categories.
   * 
   * @param options - Optional request configuration
   * @param options.params - Query parameters (currently not used)
   * @returns Promise resolving to category response
   * 
   * @example
   * ```typescript
   * const response = await categoryService.getCategories();
   * console.log(response.data); // Array of categories
   * ```
   */
  async getCategories(options?: { params?: Record<string, unknown> }): Promise<CategoryResponse> {
    return this.get(ENDPOINTS.CATEGORIES, options);
  }

  /**
   * Get category by ID
   * 
   * ⚠️ **Note**: This endpoint is not implemented in the backend API Gateway.
   * The route exists in shared types but the backend doesn't have `GET /api/categories/:id`.
   * This method is kept for compatibility but will fail if called.
   * 
   * @param id - Category ID
   * @returns Promise resolving to category data
   * @throws Error - Always throws as endpoint is not implemented
   * 
   * @deprecated This method will not work until backend implements the endpoint
   */
  async getCategoryById(id: number): Promise<CategoryResponse> {
    const endpoint = ENDPOINTS.CATEGORY_BY_ID.replace(':id', id.toString());
    return this.get(endpoint);
  }
}

const categoryService = new CategoryService();

export default categoryService;
