import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { CategoryTranslationEntity } from './CategoryTranslation.entity';

@Entity()
export class CategoryEntity {
  /**
   * Primary key - Auto-generated unique identifier
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Category title (fallback for backward compatibility)
   * For new categories, use translations instead
   */
  @Column({ nullable: true })
  title: string | null;

  /**
   * One-to-many relationship with CategoryTranslation
   * A category can have multiple translations (one per language)
   */
  @OneToMany(() => CategoryTranslationEntity, (translation) => translation.category, {
    cascade: true, // Automatically save/delete translations when category is saved/deleted
    eager: false, // Load translations only when explicitly requested
  })
  translations: CategoryTranslationEntity[];

  /**
   * Soft delete flag
   * When true, user account is disabled but data is retained
   */
  @Column({ type: 'boolean', default: false })
  deleted: boolean;

  /**
   * Timestamp when user was created
   * Automatically set by TypeORM on entity creation
   */
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  /**
   * Timestamp when user was last updated
   * Automatically updated by TypeORM on entity modification
   */
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
