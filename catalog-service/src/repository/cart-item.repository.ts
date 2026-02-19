import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItemEntity } from './CartItem.entity';

/**
 * Cart Item Repository for data access operations
 *
 * This repository encapsulates all database operations related to cart items,
 * providing a clean abstraction layer between the service layer and data access.
 */
@Injectable()
export class CartItemRepository {
  constructor(
    @InjectRepository(CartItemEntity)
    private readonly repo: Repository<CartItemEntity>,
  ) {}

  /**
   * Finds a cart item by cart ID and product ID
   *
   * @param cartId - Cart ID
   * @param productId - Product ID
   * @returns Promise<CartItemEntity | null> - Cart item if found, null otherwise
   */
  async findByCartAndProduct(
    cartId: number,
    productId: number,
  ): Promise<CartItemEntity | null> {
    return this.repo.findOne({
      where: { cartId, productId },
      relations: ['product', 'product.category', 'product.images'],
    });
  }

  /**
   * Finds all items in a cart
   *
   * @param cartId - Cart ID
   * @returns Promise<CartItemEntity[]> - Array of cart items
   */
  async findByCartId(cartId: number): Promise<CartItemEntity[]> {
    return this.repo.find({
      where: { cartId },
      relations: ['product', 'product.category', 'product.images'],
      order: { createdAt: 'ASC' },
    });
  }

  /**
   * Creates a new cart item entity (does not save to database)
   *
   * @param itemData - Cart item data to create
   * @returns CartItemEntity - Created cart item entity
   */
  create(itemData: Partial<CartItemEntity>): CartItemEntity {
    return this.repo.create(itemData);
  }

  /**
   * Saves a cart item entity to the database
   *
   * @param item - Cart item entity to save
   * @returns Promise<CartItemEntity> - Saved cart item entity
   */
  async save(item: CartItemEntity): Promise<CartItemEntity> {
    return this.repo.save(item);
  }

  /**
   * Deletes a cart item by ID
   *
   * @param id - Cart item ID
   * @returns Promise<void>
   */
  async delete(id: number): Promise<void> {
    await this.repo.delete(id);
  }

  /**
   * Deletes all items in a cart
   *
   * @param cartId - Cart ID
   * @returns Promise<void>
   */
  async deleteByCartId(cartId: number): Promise<void> {
    await this.repo.delete({ cartId });
  }
}
