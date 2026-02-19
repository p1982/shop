import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { CategoryEntity } from './Category.entity';
import { ProductImageEntity } from './ProductImage.entity';
import { ProductTranslationEntity } from './ProductTranslation.entity';

/**
 * Product Entity
 *
 * Represents a product in the database with product information.
 * This entity is used by TypeORM to map database records to TypeScript objects.
 *
 * Security considerations:
 * - Soft delete pattern (deleted flag) for data retention
 * - Price stored as decimal for precision
 * - Category relationship for product organization
 */
@Entity()
export class ProductEntity {
  /**
   * Primary key - Auto-generated unique identifier
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Product title/name (fallback for backward compatibility)
   * For new products, use translations instead
   */
  @Column({ nullable: true })
  title: string | null;

  /**
   * Product description (fallback for backward compatibility)
   * For new products, use translations instead
   */
  @Column({ type: 'text', nullable: true })
  description: string | null;

  /**
   * One-to-many relationship with ProductTranslation
   * A product can have multiple translations (one per language)
   */
  @OneToMany(() => ProductTranslationEntity, (translation) => translation.product, {
    cascade: true, // Automatically save/delete translations when product is saved/deleted
    eager: false, // Load translations only when explicitly requested
  })
  translations: ProductTranslationEntity[];

  /**
   * Product price in decimal format
   * Stored as decimal for precision in financial calculations
   */
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  /**
   * Foreign key reference to category
   */
  @Column()
  categoryId: number;

  /**
   * Many-to-one relationship with Category
   * A product belongs to one category
   */
  @ManyToOne(() => CategoryEntity, { nullable: false })
  @JoinColumn({ name: 'categoryId' })
  category: CategoryEntity;

  /**
   * One-to-many relationship with ProductImage
   * A product can have multiple images
   */
  @OneToMany(() => ProductImageEntity, (image) => image.product, {
    cascade: true, // Automatically save/delete images when product is saved/deleted
  })
  images: ProductImageEntity[];

  /**
   * Soft delete flag
   * When true, product is disabled but data is retained
   */
  @Column({ type: 'boolean', default: false })
  deleted: boolean;

  /**
   * Timestamp when product was created
   * Automatically set by TypeORM on entity creation
   */
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  /**
   * Timestamp when product was last updated
   * Automatically updated by TypeORM on entity modification
   */
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
