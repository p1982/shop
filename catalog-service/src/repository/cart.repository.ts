import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartEntity } from './Cart.entity';

/**
 * Cart Repository for data access operations
 *
 * This repository encapsulates all database operations related to carts,
 * providing a clean abstraction layer between the service layer and data access.
 */
@Injectable()
export class CartRepository {
  constructor(
    @InjectRepository(CartEntity)
    private readonly repo: Repository<CartEntity>,
  ) {}

  /**
   * Finds a cart by user ID
   *
   * @param userId - User ID
   * @returns Promise<CartEntity | null> - Cart entity if found, null otherwise
   */
  async findByUserId(userId: number): Promise<CartEntity | null> {
    return this.repo.findOne({
      where: { userId },
      relations: ['items', 'items.product', 'items.product.category', 'items.product.images'],
    });
  }

  /**
   * Creates a new cart entity (does not save to database)
   *
   * @param cartData - Cart data to create
   * @returns CartEntity - Created cart entity
   */
  create(cartData: Partial<CartEntity>): CartEntity {
    return this.repo.create(cartData);
  }

  /**
   * Saves a cart entity to the database
   *
   * @param cart - Cart entity to save
   * @returns Promise<CartEntity> - Saved cart entity
   */
  async save(cart: CartEntity): Promise<CartEntity> {
    return this.repo.save(cart);
  }

  /**
   * Deletes a cart by user ID
   *
   * @param userId - User ID
   * @returns Promise<void>
   */
  async deleteByUserId(userId: number): Promise<void> {
    await this.repo.delete({ userId });
  }
}
