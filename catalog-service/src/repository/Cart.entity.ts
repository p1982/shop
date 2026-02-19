import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { CartItemEntity } from './CartItem.entity';

/**
 * Cart Entity
 *
 * Represents a shopping cart for a user in the database.
 * Each user has one cart that contains multiple cart items.
 * This entity is used by TypeORM to map database records to TypeScript objects.
 */
@Entity()
export class CartEntity {
  /**
   * Primary key - Auto-generated unique identifier
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * User ID - Foreign key reference to user
   * Each cart belongs to one user
   */
  @Column({ unique: true })
  userId: number;

  /**
   * One-to-many relationship with CartItem
   * A cart can have multiple items
   */
  @OneToMany(() => CartItemEntity, (item) => item.cart, {
    cascade: true, // Automatically save/delete items when cart is saved/deleted
  })
  items: CartItemEntity[];

  /**
   * Timestamp when cart was created
   * Automatically set by TypeORM on entity creation
   */
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  /**
   * Timestamp when cart was last updated
   * Automatically updated by TypeORM on entity modification
   */
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
