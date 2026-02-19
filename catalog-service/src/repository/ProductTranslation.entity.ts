import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
} from 'typeorm';
import { ProductEntity } from './Product.entity';

/**
 * Product Translation Entity
 *
 * Stores multilingual translations for product titles and descriptions.
 * Each product can have multiple translations (one per language).
 *
 * Supported languages: 'en', 'uk'
 */
@Entity()
@Unique(['productId', 'locale'])
export class ProductTranslationEntity {
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Foreign key reference to product
   */
  @Column()
  productId: number;

  /**
   * Language code (ISO 639-1)
   * Examples: 'en', 'uk'
   */
  @Column({ type: 'varchar', length: 5 })
  locale: string;

  /**
   * Translated product title
   */
  @Column({ type: 'varchar', length: 255 })
  title: string;

  /**
   * Translated product description
   */
  @Column({ type: 'text', nullable: true })
  description: string | null;

  /**
   * Many-to-one relationship with Product
   */
  @ManyToOne(() => ProductEntity, (product) => product.translations, {
    onDelete: 'CASCADE', // Delete translations when product is deleted
  })
  @JoinColumn({ name: 'productId' })
  product: ProductEntity;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
