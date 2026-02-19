import { Controller } from '@nestjs/common';
import { FavoriteService } from './favorite.service';
import { MessagePattern } from '@nestjs/microservices';
import { FavoriteEntity } from '@shop/shared/server-index';
import { ProductEntity } from '../repository/Product.entity';

/**
 * Favorite controller for handling microservice favorite requests
 *
 * This controller receives RPC calls from the API Gateway and delegates
 * favorite operations to the FavoriteService.
 */
@Controller()
export class FavoriteController {
  constructor(private readonly favoriteService: FavoriteService) {}

  /**
   * Handles get favorites requests from API Gateway
   *
   * @param params - Object containing user ID and optional locale
   * @returns Promise<ProductEntity[]> - Array of favorite products with full details
   */
  @MessagePattern('favorite.getUserFavorites')
  async getUserFavorites(params: {
    userId: number;
    locale?: string;
  }): Promise<Omit<ProductEntity, 'translations'>[]> {
    return this.favoriteService.getUserFavorites(params.userId, params.locale);
  }

  /**
   * Handles add favorite requests from API Gateway
   *
   * @param params - Object containing user ID and product ID
   * @returns Promise<FavoriteEntity> - Created favorite
   */
  @MessagePattern('favorite.add')
  async addFavorite(params: {
    userId: number;
    productId: number;
  }): Promise<FavoriteEntity> {
    return this.favoriteService.addFavorite(params.userId, params.productId);
  }

  /**
   * Handles remove favorite requests from API Gateway
   *
   * @param params - Object containing user ID and product ID
   * @returns Promise<{ success: boolean }> - Success confirmation
   */
  @MessagePattern('favorite.remove')
  async removeFavorite(params: {
    userId: number;
    productId: number;
  }): Promise<{ success: boolean }> {
    return this.favoriteService.removeFavorite(
      params.userId,
      params.productId,
    );
  }

  /**
   * Handles check favorite requests from API Gateway
   *
   * @param params - Object containing user ID and product ID
   * @returns Promise<boolean> - True if product is favorited
   */
  @MessagePattern('favorite.isFavorite')
  async isFavorite(params: {
    userId: number;
    productId: number;
  }): Promise<boolean> {
    return this.favoriteService.isFavorite(params.userId, params.productId);
  }
}
