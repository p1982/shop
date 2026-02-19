import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { OrderItemEntity } from './OrderItem.entity';

/**
 * Order Entity
 *
 * Represents an order in the database.
 * Each order belongs to one user and contains multiple order items.
 * This entity is used by TypeORM to map database records to TypeScript objects.
 */
@Entity()
export class OrderEntity {
  /**
   * Primary key - Auto-generated unique identifier
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * User ID - Foreign key reference to user
   * Each order belongs to one user
   */
  @Column()
  userId: number;

  /**
   * Address ID - Foreign key reference to address
   * Shipping address for the order
   */
  @Column({ nullable: true })
  addressId: number | null;

  /**
   * Order status
   * Possible values: 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'
   */
  @Column({ type: 'varchar', default: 'confirmed' })
  status: string;

  /**
   * Total amount of the order
   * Stored as decimal for precision in financial calculations
   */
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

  /**
   * One-to-many relationship with OrderItem
   * An order can have multiple items
   */
  @OneToMany(() => OrderItemEntity, (item) => item.order, {
    cascade: true, // Automatically save/delete items when order is saved/deleted
  })
  items: OrderItemEntity[];

  /**
   * Timestamp when order was created
   * Automatically set by TypeORM on entity creation
   */
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  /**
   * Timestamp when order was last updated
   * Automatically updated by TypeORM on entity modification
   */
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

