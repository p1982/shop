import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { CartEntity } from './Cart.entity';
import { ProductEntity } from './Product.entity';

/**
 * Cart Item Entity
 *
 * Represents an item in a shopping cart in the database.
 * Each cart item references a product and contains quantity information.
 * This entity is used by TypeORM to map database records to TypeScript objects.
 */
@Entity()
export class CartItemEntity {
  /**
   * Primary key - Auto-generated unique identifier
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Foreign key reference to cart
   */
  @Column()
  cartId: number;

  /**
   * Foreign key reference to product
   */
  @Column()
  productId: number;

  /**
   * Quantity of the product in the cart
   * Must be greater than 0
   */
  @Column({ type: 'int', default: 1 })
  quantity: number;

  /**
   * Many-to-one relationship with Cart
   * Many items belong to one cart
   */
  @ManyToOne(() => CartEntity, (cart) => cart.items, {
    nullable: false,
    onDelete: 'CASCADE', // Delete items when cart is deleted
  })
  @JoinColumn({ name: 'cartId' })
  cart: CartEntity;

  /**
   * Many-to-one relationship with Product
   * Many cart items reference one product
   */
  @ManyToOne(() => ProductEntity, { nullable: false })
  @JoinColumn({ name: 'productId' })
  product: ProductEntity;

  /**
   * Timestamp when cart item was created
   * Automatically set by TypeORM on entity creation
   */
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  /**
   * Timestamp when cart item was last updated
   * Automatically updated by TypeORM on entity modification
   */
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
