import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { FavoriteEntity } from '@shop/shared/server-index';

/**
 * Favorite Repository for data access operations
 *
 * This repository encapsulates all database operations related to favorites,
 * providing a clean abstraction layer between the service layer and data access.
 */
@Injectable()
export class FavoriteRepository {
  constructor(
    @InjectRepository(FavoriteEntity)
    private readonly repo: Repository<FavoriteEntity>,
  ) {}

  /**
   * Finds all favorites for a user
   *
   * @param userId - User ID
   * @returns Promise<FavoriteEntity[]> - Array of favorite entities
   */
  async findByUserId(userId: number): Promise<FavoriteEntity[]> {
    return this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Finds a favorite by user ID and product ID
   *
   * @param userId - User ID
   * @param productId - Product ID
   * @returns Promise<FavoriteEntity | null> - Favorite entity if found, null otherwise
   */
  async findByUserAndProduct(
    userId: number,
    productId: number,
  ): Promise<FavoriteEntity | null> {
    return this.repo.findOne({
      where: { userId, productId },
    });
  }

  /**
   * Creates a new favorite entity (does not save to database)
   *
   * @param favoriteData - Favorite data to create
   * @returns FavoriteEntity - Created favorite entity
   */
  create(favoriteData: Partial<FavoriteEntity>): FavoriteEntity {
    return this.repo.create(favoriteData);
  }

  /**
   * Saves a favorite entity to the database
   *
   * @param favorite - Favorite entity to save
   * @returns Promise<FavoriteEntity> - Saved favorite entity
   */
  async save(favorite: FavoriteEntity): Promise<FavoriteEntity> {
    return this.repo.save(favorite);
  }

  /**
   * Deletes a favorite by user ID and product ID
   *
   * @param userId - User ID
   * @param productId - Product ID
   * @returns Promise<void>
   */
  async delete(userId: number, productId: number): Promise<void> {
    await this.repo.delete({ userId, productId });
  }

  /**
   * Finds all favorite product IDs for a user
   * Optimized method to check multiple products at once
   *
   * @param userId - User ID
   * @param productIds - Array of product IDs to check
   * @returns Promise<number[]> - Array of product IDs that are favorites
   */
  async findFavoriteProductIds(
    userId: number,
    productIds: number[],
  ): Promise<number[]> {
    if (productIds.length === 0) {
      return [];
    }
    const favorites = await this.repo.find({
      where: { userId, productId: In(productIds) },
      select: ['productId'],
    });
    return favorites.map(f => f.productId);
  }
}
