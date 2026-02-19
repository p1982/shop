import apiInstance from '.';
import ApiServices from './abstract-api-services';
import { ENDPOINTS, ProductResponse, ProductSearchResponse } from '@shop/shared';

/**
 * Product Service
 * 
 * Handles all product-related API calls including:
 * - Fetching products with pagination, filtering, and sorting
 * - Fetching a single product by ID
 * 
 * Supports query parameters for advanced filtering and pagination.
 * 
 * @example
 * ```typescript
 * import productService from '@/api/product-services';
 * 
 * // Get all products with filters
 * const products = await productService.getProducts({
 *   params: {
 *     page: 1,
 *     limit: 10,
 *     categoryId: 5,
 *     search: 'laptop',
 *     sortBy: 'price',
 *     sortOrder: 'asc'
 *   }
 * });
 * 
 * // Get single product
 * const product = await productService.getProductById(123);
 * ```
 */
class ProductService extends ApiServices {
  constructor() {
    super(apiInstance);
  }

  /**
   * Get all products
   * 
   * Retrieves a paginated list of products with optional filtering and sorting.
   * 
   * @param options - Optional request configuration
   * @param options.params - Query parameters for filtering, pagination, and sorting
   * @param options.params.page - Page number (default: 1)
   * @param options.params.limit - Items per page (default: 100)
   * @param options.params.categoryId - Filter by category ID
   * @param options.params.search - Search term (searches in title and description)
   * @param options.params.sortBy - Sort field: 'title', 'price', 'createdAt', 'updatedAt'
   * @param options.params.sortOrder - Sort order: 'asc' or 'desc'
   * @returns Promise resolving to paginated product search response
   * 
   * @example
   * ```typescript
   * // Get first page of products
   * const response = await productService.getProducts({
   *   params: { page: 1, limit: 20 }
   * });
   * 
   * // Search products
   * const searchResults = await productService.getProducts({
   *   params: { search: 'laptop', sortBy: 'price', sortOrder: 'asc' }
   * });
   * ```
   */
  async getProducts(options?: { params?: Record<string, unknown> }): Promise<ProductSearchResponse> {
    return this.get(ENDPOINTS.PRODUCTS, options);
  }

  /**
   * Get product by ID
   * 
   * Retrieves a single product by its unique identifier.
   * 
   * @param id - Product ID
   * @returns Promise resolving to product data
   * @throws Error if product not found
   * 
   * @example
   * ```typescript
   * const product = await productService.getProductById(123);
   * console.log(product.data.title); // Product title
   * ```
   */
  async getProductById(id: number): Promise<ProductResponse> {
    const endpoint = ENDPOINTS.PRODUCT_BY_ID.replace(':id', id.toString());
    return this.get(endpoint);
  }
}

const productService = new ProductService();

export default productService;
