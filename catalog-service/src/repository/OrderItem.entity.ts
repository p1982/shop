import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { OrderEntity } from './Order.entity';
import { ProductEntity } from './Product.entity';

/**
 * Order Item Entity
 *
 * Represents an item in an order in the database.
 * Each order item references a product and contains quantity and price information.
 * This entity is used by TypeORM to map database records to TypeScript objects.
 */
@Entity()
export class OrderItemEntity {
  /**
   * Primary key - Auto-generated unique identifier
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Foreign key reference to order
   */
  @Column()
  orderId: number;

  /**
   * Foreign key reference to product
   */
  @Column()
  productId: number;

  /**
   * Quantity of the product in the order
   * Must be greater than 0
   */
  @Column({ type: 'int' })
  quantity: number;

  /**
   * Price of the product at the time of order
   * Stored as decimal for precision in financial calculations
   */
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  /**
   * Many-to-one relationship with Order
   * Many items belong to one order
   */
  @ManyToOne(() => OrderEntity, (order) => order.items, {
    nullable: false,
    onDelete: 'CASCADE', // Delete items when order is deleted
  })
  @JoinColumn({ name: 'orderId' })
  order: OrderEntity;

  /**
   * Many-to-one relationship with Product
   * Many order items reference one product
   */
  @ManyToOne(() => ProductEntity, { nullable: false })
  @JoinColumn({ name: 'productId' })
  product: ProductEntity;

  /**
   * Timestamp when order item was created
   * Automatically set by TypeORM on entity creation
   */
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  /**
   * Timestamp when order item was last updated
   * Automatically updated by TypeORM on entity modification
   */
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

