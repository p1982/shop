import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderItemEntity } from './OrderItem.entity';

/**
 * Order Item Repository for data access operations
 *
 * This repository encapsulates all database operations related to order items,
 * providing a clean abstraction layer between the service layer and data access.
 */
@Injectable()
export class OrderItemRepository {
  constructor(
    @InjectRepository(OrderItemEntity)
    private readonly repo: Repository<OrderItemEntity>,
  ) {}

  /**
   * Finds all items in an order
   *
   * @param orderId - Order ID
   * @returns Promise<OrderItemEntity[]> - Array of order items
   */
  async findByOrderId(orderId: number): Promise<OrderItemEntity[]> {
    return this.repo.find({
      where: { orderId },
      relations: ['product', 'product.category', 'product.images'],
      order: { createdAt: 'ASC' },
    });
  }

  /**
   * Creates a new order item entity (does not save to database)
   *
   * @param itemData - Order item data to create
   * @returns OrderItemEntity - Created order item entity
   */
  create(itemData: Partial<OrderItemEntity>): OrderItemEntity {
    return this.repo.create(itemData);
  }

  /**
   * Saves an order item entity to the database
   *
   * @param item - Order item entity to save
   * @returns Promise<OrderItemEntity> - Saved order item entity
   */
  async save(item: OrderItemEntity): Promise<OrderItemEntity> {
    return this.repo.save(item);
  }

  /**
   * Saves multiple order items to the database
   *
   * @param items - Array of order item entities to save
   * @returns Promise<OrderItemEntity[]> - Saved order item entities
   */
  async saveMany(items: OrderItemEntity[]): Promise<OrderItemEntity[]> {
    return this.repo.save(items);
  }
}

