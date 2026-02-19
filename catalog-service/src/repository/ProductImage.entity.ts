import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ProductEntity } from './Product.entity';

/**
 * Product Image Entity
 *
 * Represents an image associated with a product in the database.
 * A product can have multiple images (One-to-Many relationship).
 * This entity is used by TypeORM to map database records to TypeScript objects.
 *
 * Security considerations:
 * - Soft delete pattern (deleted flag) for data retention
 * - imgUrl stores the URL/path to the image file
 * - alt text for accessibility (screen readers)
 */
@Entity()
export class ProductImageEntity {
  /**
   * Primary key - Auto-generated unique identifier
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Image URL or file path
   * Can be a URL to external storage (e.g., Cloudinary, S3) or local path
   */
  @Column({ type: 'varchar', length: 500 })
  imgUrl: string;

  /**
   * Alternative text for the image
   * Used for accessibility (screen readers) and SEO
   */
  @Column({ type: 'varchar', length: 255, nullable: true })
  alt: string | null;

  /**
   * Foreign key reference to product
   */
  @Column()
  productId: number;

  /**
   * Many-to-one relationship with Product
   * Many images belong to one product
   */
  @ManyToOne(() => ProductEntity, (product) => product.images, {
    nullable: false,
    onDelete: 'CASCADE', // Delete images when product is deleted
  })
  @JoinColumn({ name: 'productId' })
  product: ProductEntity;

  /**
   * Order/position of image in the product gallery
   * Lower numbers appear first (e.g., 1 = main image)
   */
  @Column({ type: 'int', default: 0 })
  order: number;

  /**
   * Soft delete flag
   * When true, image is disabled but data is retained
   */
  @Column({ type: 'boolean', default: false })
  deleted: boolean;

  /**
   * Timestamp when image was created
   * Automatically set by TypeORM on entity creation
   */
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  /**
   * Timestamp when image was last updated
   * Automatically updated by TypeORM on entity modification
   */
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
