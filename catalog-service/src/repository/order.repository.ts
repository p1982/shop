import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderEntity } from './Order.entity';

/**
 * Order Repository for data access operations
 *
 * This repository encapsulates all database operations related to orders,
 * providing a clean abstraction layer between the service layer and data access.
 */
@Injectable()
export class OrderRepository {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly repo: Repository<OrderEntity>,
  ) {}

  /**
   * Finds orders by user ID
   *
   * @param userId - User ID
   * @returns Promise<OrderEntity[]> - Array of orders
   */
  async findByUserId(userId: number): Promise<OrderEntity[]> {
    return this.repo.find({
      where: { userId },
      relations: ['items', 'items.product', 'items.product.category', 'items.product.images'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Finds an order by ID
   *
   * @param id - Order ID
   * @returns Promise<OrderEntity | null> - Order entity if found, null otherwise
   */
  async findById(id: number): Promise<OrderEntity | null> {
    return this.repo.findOne({
      where: { id },
      relations: ['items', 'items.product', 'items.product.category', 'items.product.images'],
    });
  }

  /**
   * Creates a new order entity (does not save to database)
   *
   * @param orderData - Order data to create
   * @returns OrderEntity - Created order entity
   */
  create(orderData: Partial<OrderEntity>): OrderEntity {
    return this.repo.create(orderData);
  }

  /**
   * Saves an order entity to the database
   *
   * @param order - Order entity to save
   * @returns Promise<OrderEntity> - Saved order entity
   */
  async save(order: OrderEntity): Promise<OrderEntity> {
    return this.repo.save(order);
  }
}

