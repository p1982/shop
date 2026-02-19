import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { createRpcException } from '@shop/shared/server-index';
import { CategoryRepository } from '../repository/category.repository';
import { CategoryEntity } from '../repository/Category.entity';
import { CategoryTranslationRepository } from '../repository/category-translation.repository';
import { CacheService } from '../cache/cache.service';
import { localizeCategory, normalizeLocale } from '../lib/i18n-helper';

/**
 * Category service responsible for category data operations
 *
 * This service handles:
 * - Finding categories by name
 * - Retrieving all available categories
 *
 * Uses Repository Pattern for data access and standardized error handling
 * through RpcException for consistent error responses across microservices.
 *
 * All operations filter out soft-deleted categories (deleted: true).
 * Logging is handled by LoggingMiddleware at the API Gateway level.
 *
 * Caching:
 * - Categories are cached with TTL of 2 hours (7200 seconds)
 * - Cache keys: 'category:{title}', 'categories:all'
 * - Cache is invalidated on category creation/update
 *
 * @example
 * ```typescript
 * // Find category by name
 * const category = await categoryService.findByName('Чоловічий одяг');
 *
 * // Get all categories
 * const categories = await categoryService.findAllCategory();
 * ```
 */
@Injectable()
export class CategoryService {
  private readonly CACHE_TTL = 7200; // 2 hours in seconds

  constructor(
    private readonly Repository: CategoryRepository,
    private readonly translationRepository: CategoryTranslationRepository,
    private readonly cacheService: CacheService,
  ) {}

  /**
   * Finds a category by its title
   *
   * Searches for a category in the database by exact title match.
   * Only returns non-deleted categories. Throws an exception if category
   * is not found to ensure consistent error handling.
   *
   * @param title - Category title to search for (case-sensitive)
   * @param locale - Optional locale for translation (defaults to 'en')
   * @returns Promise<CategoryEntity | null> - Category entity if found, null otherwise
   * @throws {RpcException} - If category with given title is not found
   */
  async findByName(
    title: string,
    locale?: string,
  ): Promise<Omit<CategoryEntity, 'translations'> | null> {
    const normalizedLocale = normalizeLocale(locale);
    
    // Step 1: Try to get from cache
    const cacheKey = `category:${title}:${normalizedLocale}`;
    const cached =
      await this.cacheService.getJSON<Omit<CategoryEntity, 'translations'>>(
        cacheKey,
      );
    if (cached) {
      return cached;
    }

    // Step 2: Search for category in database
    const category = await this.Repository.findByName(title);

    // Step 3: Validate category exists
    if (!category) {
      throw new RpcException(createRpcException('CATEGORY_NOT_FOUND'));
    }

    // Step 4: Load translations
    const translations = await this.translationRepository.findByCategoryId(category.id);
    const categoryWithTranslations = { ...category, translations };

    // Step 5: Apply localization
    const localizedCategory = localizeCategory(categoryWithTranslations, normalizedLocale);

    // Step 6: Cache the localized category
    await this.cacheService.setJSON(cacheKey, localizedCategory, this.CACHE_TTL);

    // Step 7: Return localized category
    return localizedCategory;
  }

  /**
   * Retrieves all available categories from the database
   *
   * Returns a list of all non-deleted categories with translations.
   * The list is ordered by the default database ordering (typically by creation date).
   * Returns an empty array if no categories exist.
   *
   * @param locale - Optional locale for translation (defaults to 'en')
   * @returns Promise<CategoryEntity[]> - Array of all available category entities with localized titles
   */
  async findAllCategory(
    locale?: string,
  ): Promise<Omit<CategoryEntity, 'translations'>[]> {
    const normalizedLocale = normalizeLocale(locale);
    
    // Step 1: Try to get from cache
    const cacheKey = `categories:all:${normalizedLocale}`;
    const cached =
      await this.cacheService.getJSON<Omit<CategoryEntity, 'translations'>[]>(
        cacheKey,
      );
    if (cached) {
      return cached;
    }

    // Step 2: Retrieve all non-deleted categories from database
    const categories = await this.Repository.findAll();

    // Step 3: Load all translations for all categories in one query
    const categoryIds = categories.map(c => c.id);
    const allTranslations = await this.translationRepository.findByCategoryIds(categoryIds);

    // Step 4: Group translations by categoryId
    const translationsByCategoryId = new Map<number, typeof allTranslations>();
    allTranslations.forEach(translation => {
      const existing = translationsByCategoryId.get(translation.categoryId) || [];
      existing.push(translation);
      translationsByCategoryId.set(translation.categoryId, existing);
    });

    // Step 5: Apply localization to each category
    const localizedCategories = categories.map(category => {
      const translations = translationsByCategoryId.get(category.id) || [];
      return localizeCategory({ ...category, translations }, normalizedLocale);
    });

    // Step 6: Cache the localized categories
    await this.cacheService.setJSON(cacheKey, localizedCategories, this.CACHE_TTL);

    // Step 7: Return localized categories
    return localizedCategories;
  }
}
