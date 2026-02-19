import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { createRpcException } from '@shop/shared/server-index';
import { ProductSearchParams } from '@shop/shared';
import { ProductRepository } from '../repository/product.repository';
import { ProductEntity } from '../repository/Product.entity';
import { ProductTranslationRepository } from '../repository/product-translation.repository';
import { FavoriteRepository } from '../repository/favorite.repository';
import { CacheService } from '../cache/cache.service';
import { localizeProduct, normalizeLocale } from '../lib/i18n-helper';

/**
 * Product service responsible for product data operations
 *
 * This service handles:
 * - Finding products by ID
 * - Finding products by category
 * - Retrieving all available products
 * - Creating new products
 *
 * Uses Repository Pattern for data access and standardized error handling
 * through RpcException for consistent error responses across microservices.
 *
 * All operations filter out soft-deleted products (deleted: true).
 * Logging is handled by LoggingMiddleware at the API Gateway level.
 *
 * Caching:
 * - Products are cached with TTL of 1 hour (3600 seconds)
 * - Cache keys: 'product:{id}', 'products:all', 'products:category:{categoryId}'
 * - Cache is invalidated on product creation/update
 */
@Injectable()
export class ProductService {
  private readonly CACHE_TTL = 3600; // 1 hour in seconds

  constructor(
    private readonly productRepository: ProductRepository,
    private readonly translationRepository: ProductTranslationRepository,
    private readonly favoriteRepository: FavoriteRepository,
    private readonly cacheService: CacheService,
  ) {}

  /**
   * Helper method to add isFavorite field to products
   *
   * @param products - Array of products
   * @param userId - Optional user ID to check favorites
   * @returns Products with isFavorite field added
   */
  private async addFavoriteInfo(
    products: Omit<ProductEntity, 'translations'>[],
    userId?: number,
  ): Promise<(Omit<ProductEntity, 'translations'> & { isFavorite: boolean })[]> {
    if (!userId || products.length === 0) {
      return products.map(p => ({ ...p, isFavorite: false }));
    }

    const productIds = products.map(p => p.id);
    const favoriteProductIds = await this.favoriteRepository.findFavoriteProductIds(
      userId,
      productIds,
    );
    const favoriteSet = new Set(favoriteProductIds);

    return products.map(p => ({
      ...p,
      isFavorite: favoriteSet.has(p.id),
    }));
  }

  /**
   * Finds a product by its ID
   *
   * Searches for a product in the database by ID with localization.
   * Only returns non-deleted products. Throws an exception if product
   * is not found to ensure consistent error handling.
   *
   * Uses Redis cache to reduce database load for frequently accessed products.
   *
   * @param id - Product ID to search for
   * @param locale - Optional locale for translation (defaults to 'en')
   * @param userId - Optional user ID to check if product is favorite
   * @returns Promise<ProductEntity> - Product entity if found
   * @throws {RpcException} - If product with given ID is not found
   */
  async findById(
    id: number,
    locale?: string,
    userId?: number,
  ): Promise<Omit<ProductEntity, 'translations'> & { isFavorite: boolean }> {
    const normalizedLocale = normalizeLocale(locale);
    
    // Step 1: Try to get from cache (cache doesn't include userId-specific favorite info)
    const cacheKey = `product:${id}:${normalizedLocale}`;
    const cached =
      await this.cacheService.getJSON<Omit<ProductEntity, 'translations'>>(
        cacheKey,
      );
    
    let localizedProduct: Omit<ProductEntity, 'translations'>;
    if (cached) {
      localizedProduct = cached;
    } else {
      // Step 2: Search for product in database
      const product = await this.productRepository.findById(id);

      // Step 3: Validate product exists
      if (!product) {
        throw new RpcException(createRpcException('PRODUCT_NOT_FOUND'));
      }

      // Step 4: Load translations
      const translations = await this.translationRepository.findByProductId(product.id);
      const productWithTranslations = { ...product, translations };

      // Step 5: Apply localization
      localizedProduct = localizeProduct(productWithTranslations, normalizedLocale);

      // Step 6: Cache the localized product
      await this.cacheService.setJSON(cacheKey, localizedProduct, this.CACHE_TTL);
    }

    // Step 7: Add favorite information
    const productsWithFavorites = await this.addFavoriteInfo([localizedProduct], userId);
    return productsWithFavorites[0];
  }

  /**
   * Retrieves all available products from the database
   *
   * Returns a list of all non-deleted products with translations.
   * The list is ordered by creation date (newest first).
   *
   * Uses Redis cache to reduce database load for frequently accessed data.
   *
   * @param locale - Optional locale for translation (defaults to 'en')
   * @param userId - Optional user ID to check if products are favorites
   * @returns Promise<ProductEntity[]> - Array of all available product entities with localized titles and descriptions
   */
  async findAll(
    locale?: string,
    userId?: number,
  ): Promise<(Omit<ProductEntity, 'translations'> & { isFavorite: boolean })[]> {
    const normalizedLocale = normalizeLocale(locale);
    
    // Step 1: Try to get from cache (cache doesn't include userId-specific favorite info)
    const cacheKey = `products:all:${normalizedLocale}`;
    const cached =
      await this.cacheService.getJSON<Omit<ProductEntity, 'translations'>[]>(
        cacheKey,
      );
    
    let localizedProducts: Omit<ProductEntity, 'translations'>[];
    if (cached) {
      localizedProducts = cached;
    } else {
      // Step 2: Retrieve all non-deleted products from database
      const products = await this.productRepository.findAll();

      // Step 3: Load all translations for all products in one query
      const productIds = products.map(p => p.id);
      const allTranslations = await this.translationRepository.findByProductIds(productIds);

      // Step 4: Group translations by productId
      const translationsByProductId = new Map<number, typeof allTranslations>();
      allTranslations.forEach(translation => {
        const existing = translationsByProductId.get(translation.productId) || [];
        existing.push(translation);
        translationsByProductId.set(translation.productId, existing);
      });

      // Step 5: Apply localization to each product
      localizedProducts = products.map(product => {
        const translations = translationsByProductId.get(product.id) || [];
        return localizeProduct({ ...product, translations }, normalizedLocale);
      });

      // Step 6: Cache the localized products
      await this.cacheService.setJSON(cacheKey, localizedProducts, this.CACHE_TTL);
    }

    // Step 7: Add favorite information
    return this.addFavoriteInfo(localizedProducts, userId);
  }

  /**
   * Finds products by category ID
   *
   * Returns all products belonging to a specific category with translations.
   * Only returns non-deleted products.
   *
   * Uses Redis cache to reduce database load for frequently accessed categories.
   *
   * @param categoryId - Category ID to filter products by
   * @param locale - Optional locale for translation (defaults to 'en')
   * @param userId - Optional user ID to check if products are favorites
   * @returns Promise<ProductEntity[]> - Array of products in the category with localized titles and descriptions
   */
  async findByCategoryId(
    categoryId: number,
    locale?: string,
    userId?: number,
  ): Promise<(Omit<ProductEntity, 'translations'> & { isFavorite: boolean })[]> {
    const normalizedLocale = normalizeLocale(locale);
    
    // Step 1: Try to get from cache (cache doesn't include userId-specific favorite info)
    const cacheKey = `products:category:${categoryId}:${normalizedLocale}`;
    const cached =
      await this.cacheService.getJSON<Omit<ProductEntity, 'translations'>[]>(
        cacheKey,
      );
    
    let localizedProducts: Omit<ProductEntity, 'translations'>[];
    if (cached) {
      localizedProducts = cached;
    } else {
      // Step 2: Retrieve products filtered by category
      const products = await this.productRepository.findByCategoryId(categoryId);

      // Step 3: Load all translations for all products in one query
      const productIds = products.map(p => p.id);
      const allTranslations = await this.translationRepository.findByProductIds(productIds);

      // Step 4: Group translations by productId
      const translationsByProductId = new Map<number, typeof allTranslations>();
      allTranslations.forEach(translation => {
        const existing = translationsByProductId.get(translation.productId) || [];
        existing.push(translation);
        translationsByProductId.set(translation.productId, existing);
      });

      // Step 5: Apply localization to each product
      localizedProducts = products.map(product => {
        const translations = translationsByProductId.get(product.id) || [];
        return localizeProduct({ ...product, translations }, normalizedLocale);
      });

      // Step 6: Cache the localized products
      await this.cacheService.setJSON(cacheKey, localizedProducts, this.CACHE_TTL);
    }

    // Step 7: Add favorite information
    return this.addFavoriteInfo(localizedProducts, userId);
  }

  /**
   * Creates a new product
   *
   * Creates a new product entity and saves it to the database.
   * Validates that required fields are present.
   *
   * Invalidates related cache entries to ensure data consistency.
   *
   * @param productData - Product data to create
   * @returns Promise<ProductEntity> - Created product entity
   */
  async create(productData: Partial<ProductEntity>): Promise<ProductEntity> {
    // Step 1: Validate required fields
    if (!productData.title || !productData.price || !productData.categoryId) {
      throw new RpcException(createRpcException('INVALID_PRODUCT_DATA'));
    }

    // Step 2: Create product entity
    const product = this.productRepository.create({
      ...productData,
      deleted: false,
    });

    // Step 3: Save product to database
    const savedProduct = await this.productRepository.save(product);

    // Step 4: Invalidate cache
    await this.invalidateProductCache(savedProduct.id, savedProduct.categoryId);

    // Step 5: Return saved product
    return savedProduct;
  }

  /**
   * Invalidates product-related cache entries
   *
   * @param productId - Product ID (optional)
   * @param categoryId - Category ID (optional)
   */
  private async invalidateProductCache(
    productId?: number,
    categoryId?: number,
  ): Promise<void> {
    const promises: Promise<number>[] = [
      this.cacheService.del('products:all'), // Invalidate all products cache
    ];

    if (productId) {
      promises.push(this.cacheService.del(`product:${productId}`));
    }

    if (categoryId) {
      promises.push(this.cacheService.del(`products:category:${categoryId}`));
    }

    // Also invalidate search cache patterns
    promises.push(this.cacheService.delPattern('products:search:*'));

    await Promise.all(promises);
  }

  /**
   * Finds products with pagination support
   *
   * @param skip - Number of records to skip (for pagination)
   * @param take - Number of records to take (page size)
   * @returns Promise<ProductEntity[]> - Array of products
   */
  async findWithPagination(
    skip: number = 0,
    take: number = 10,
  ): Promise<ProductEntity[]> {
    return this.productRepository.findWithPagination(skip, take);
  }

  /**
   * Searches products with filtering, sorting, and pagination
   *
   * Supports:
   * - Text search in title and description
   * - Filtering by category
   * - Sorting by title, price, createdAt, or updatedAt
   * - Pagination with metadata (total, totalPages)
   * - Localization based on locale
   * - Favorite status for authenticated users
   *
   * @param params - Search parameters (including optional locale and userId)
   * @returns Promise with paginated products and metadata
   */
  async search(params: ProductSearchParams & { locale?: string; userId?: number }): Promise<{
    data: (Omit<ProductEntity, 'translations'> & { isFavorite: boolean })[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const normalizedLocale = normalizeLocale(params.locale);
    
    // Validate pagination parameters
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 10)); // Max 100 items per page

    // Perform search (repository doesn't use locale, searches in original fields)
    const { products, total } = await this.productRepository.search({
      ...params,
      page,
      limit,
    });

    // Load all translations for all products in one query
    const productIds = products.map(p => p.id);
    const allTranslations = await this.translationRepository.findByProductIds(productIds);

    // Group translations by productId
    const translationsByProductId = new Map<number, typeof allTranslations>();
    allTranslations.forEach(translation => {
      const existing = translationsByProductId.get(translation.productId) || [];
      existing.push(translation);
      translationsByProductId.set(translation.productId, existing);
    });

    // Apply localization to each product
    const localizedProducts = products.map(product => {
      const translations = translationsByProductId.get(product.id) || [];
      return localizeProduct({ ...product, translations }, normalizedLocale);
    });

    // Add favorite information
    const productsWithFavorites = await this.addFavoriteInfo(localizedProducts, params.userId);

    // Calculate total pages
    const totalPages = Math.ceil(total / limit);

    return {
      data: productsWithFavorites,
      total,
      page,
      limit,
      totalPages,
    };
  }
}
