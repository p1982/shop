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
import { CategoryEntity } from './Category.entity';

/**
 * Category Translation Entity
 *
 * Stores multilingual translations for category titles.
 * Each category can have multiple translations (one per language).
 *
 * Supported languages: 'en', 'uk'
 */
@Entity()
@Unique(['categoryId', 'locale'])
export class CategoryTranslationEntity {
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Foreign key reference to category
   */
  @Column()
  categoryId: number;

  /**
   * Language code (ISO 639-1)
   * Examples: 'en', 'uk'
   */
  @Column({ type: 'varchar', length: 5 })
  locale: string;

  /**
   * Translated category title
   */
  @Column({ type: 'varchar', length: 255 })
  title: string;

  /**
   * Many-to-one relationship with Category
   */
  @ManyToOne(() => CategoryEntity, (category) => category.translations, {
    onDelete: 'CASCADE', // Delete translations when category is deleted
  })
  @JoinColumn({ name: 'categoryId' })
  category: CategoryEntity;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
