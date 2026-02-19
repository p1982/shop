import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { createRpcException } from '@shop/shared/server-index';
import { FavoriteRepository } from '../repository/favorite.repository';
import { ProductRepository } from '../repository/product.repository';
import { ProductTranslationRepository } from '../repository/product-translation.repository';
import { FavoriteEntity } from '@shop/shared/server-index';
import { ProductEntity } from '../repository/Product.entity';
import { localizeProduct, normalizeLocale } from '../lib/i18n-helper';

/**
 * Favorite service responsible for favorite products operations
 *
 * This service handles:
 * - Getting user's favorites
 * - Adding product to favorites
 * - Removing product from favorites
 *
 * Uses Repository Pattern for data access and standardized error handling
 * through RpcException for consistent error responses across microservices.
 */
@Injectable()
export class FavoriteService {
  constructor(
    private readonly favoriteRepository: FavoriteRepository,
    private readonly productRepository: ProductRepository,
    private readonly translationRepository: ProductTranslationRepository,
  ) {}

  /**
   * Gets all favorite products for a user with full product details
   *
   * @param userId - User ID
   * @param locale - Optional locale for translation (defaults to 'en')
   * @returns Promise<ProductEntity[]> - Array of product entities with localized titles and descriptions
   */
  async getUserFavorites(
    userId: number,
    locale?: string,
  ): Promise<Omit<ProductEntity, 'translations'>[]> {
    const normalizedLocale = normalizeLocale(locale);
    
    // Step 1: Get all favorites for the user
    const favorites = await this.favoriteRepository.findByUserId(userId);
    
    if (favorites.length === 0) {
      return [];
    }

    // Step 2: Extract product IDs
    const productIds = favorites.map(f => f.productId);

    // Step 3: Get all products in one query
    const products = await this.productRepository.findByIds(productIds);
    
    // Step 4: Preserve order from favorites (newest first) and filter out deleted
    const productMap = new Map<number, ProductEntity>();
    products.forEach(product => {
      if (!product.deleted) {
        productMap.set(product.id, product);
      }
    });
    
    // Step 5: Build ordered array based on favorites order
    const validProducts = favorites
      .map(f => productMap.get(f.productId))
      .filter((p): p is ProductEntity => p !== undefined);

    if (validProducts.length === 0) {
      return [];
    }

    // Step 6: Load all translations for all products in one query
    const allTranslations = await this.translationRepository.findByProductIds(
      validProducts.map(p => p.id),
    );

    // Step 7: Group translations by productId
    const translationsByProductId = new Map<number, typeof allTranslations>();
    allTranslations.forEach(translation => {
      const existing = translationsByProductId.get(translation.productId) || [];
      existing.push(translation);
      translationsByProductId.set(translation.productId, existing);
    });

    // Step 8: Apply localization to each product
    const localizedProducts = validProducts.map(product => {
      const translations = translationsByProductId.get(product.id) || [];
      return localizeProduct({ ...product, translations }, normalizedLocale);
    });

    // Step 9: Return localized products
    return localizedProducts;
  }

  /**
   * Adds a product to user's favorites
   *
   * @param userId - User ID
   * @param productId - Product ID
   * @returns Promise<FavoriteEntity> - Created favorite entity
   */
  async addFavorite(
    userId: number,
    productId: number,
  ): Promise<FavoriteEntity> {
    // Step 1: Validate product exists
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new RpcException(createRpcException('PRODUCT_NOT_FOUND'));
    }

    // Step 2: Check if already in favorites
    const existing = await this.favoriteRepository.findByUserAndProduct(
      userId,
      productId,
    );
    if (existing) {
      throw new RpcException(createRpcException('FAVORITE_ALREADY_EXISTS'));
    }

    // Step 3: Create favorite
    const favorite = this.favoriteRepository.create({
      userId,
      productId,
    });
    return this.favoriteRepository.save(favorite);
  }

  /**
   * Removes a product from user's favorites
   *
   * @param userId - User ID
   * @param productId - Product ID
   * @returns Promise<{ success: boolean }> - Success confirmation
   */
  async removeFavorite(
    userId: number,
    productId: number,
  ): Promise<{ success: boolean }> {
    // Step 1: Check if favorite exists
    const favorite = await this.favoriteRepository.findByUserAndProduct(
      userId,
      productId,
    );
    if (!favorite) {
      throw new RpcException(createRpcException('FAVORITE_NOT_FOUND'));
    }

    // Step 2: Delete favorite
    await this.favoriteRepository.delete(userId, productId);
    return { success: true };
  }

  /**
   * Checks if a product is in user's favorites
   *
   * @param userId - User ID
   * @param productId - Product ID
   * @returns Promise<boolean> - True if product is favorited
   */
  async isFavorite(userId: number, productId: number): Promise<boolean> {
    const favorite = await this.favoriteRepository.findByUserAndProduct(
      userId,
      productId,
    );
    return !!favorite;
  }
}
