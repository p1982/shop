import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductImageEntity } from './ProductImage.entity';

/**
 * Product Image Repository for data access operations
 *
 * This repository encapsulates all database operations related to product images,
 * providing a clean abstraction layer between the service layer and data access.
 *
 * Benefits:
 * - Separation of Concerns: Data access logic separated from business logic
 * - Testability: Easy to mock in unit tests
 * - Maintainability: Changes to database schema don't affect service logic
 * - DRY Principle: Reusable repository methods
 */
@Injectable()
export class ProductImageRepository {
  constructor(
    @InjectRepository(ProductImageEntity)
    private readonly repo: Repository<ProductImageEntity>,
  ) {}

  /**
   * Finds all images for a specific product
   *
   * @param productId - Product ID
   * @returns Promise<ProductImageEntity[]> - Array of product images ordered by order field
   */
  async findByProductId(productId: number): Promise<ProductImageEntity[]> {
    return this.repo.find({
      where: { productId, deleted: false },
      order: { order: 'ASC', createdAt: 'ASC' },
    });
  }

  /**
   * Finds an image by ID
   *
   * @param id - Image ID
   * @returns Promise<ProductImageEntity | null> - Image entity if found, null otherwise
   */
  async findById(id: number): Promise<ProductImageEntity | null> {
    return this.repo.findOne({
      where: { id, deleted: false },
      relations: ['product'],
    });
  }

  /**
   * Creates a new product image entity (does not save to database)
   *
   * @param imageData - Image data to create
   * @returns ProductImageEntity - Created image entity
   */
  create(imageData: Partial<ProductImageEntity>): ProductImageEntity {
    return this.repo.create(imageData);
  }

  /**
   * Saves a product image entity to the database
   *
   * @param image - Image entity to save
   * @returns Promise<ProductImageEntity> - Saved image entity
   */
  async save(image: ProductImageEntity): Promise<ProductImageEntity> {
    return this.repo.save(image);
  }

  /**
   * Saves multiple product images to the database
   *
   * @param images - Array of image entities to save
   * @returns Promise<ProductImageEntity[]> - Saved image entities
   */
  async saveMany(images: ProductImageEntity[]): Promise<ProductImageEntity[]> {
    return this.repo.save(images);
  }

  /**
   * Deletes an image (soft delete)
   *
   * @param id - Image ID
   * @returns Promise<void>
   */
  async delete(id: number): Promise<void> {
    await this.repo.update(id, { deleted: true });
  }
}
