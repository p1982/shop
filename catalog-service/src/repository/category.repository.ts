import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryEntity } from './Category.entity';

/**
 * Category Repository for data access operations
 *
 * This repository encapsulates all database operations related to categories,
 * providing a clean abstraction layer between the service layer and data access.
 *
 * Benefits:
 * - Separation of Concerns: Data access logic separated from business logic
 * - Testability: Easy to mock in unit tests
 * - Maintainability: Changes to database schema don't affect service logic
 * - DRY Principle: Reusable repository methods
 *
 * All queries automatically filter out soft-deleted categories (deleted: true)
 * to ensure data integrity and prevent access to removed categories.
 */
@Injectable()
export class CategoryRepository {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly repo: Repository<CategoryEntity>,
  ) {}

  /**
   * Finds a category by its title
   *
   * Performs a case-sensitive exact match search for a category by title.
   * Returns the category entity if found, or null if no matching category exists.
   * This method does not filter by deleted status - it returns all categories
   * including soft-deleted ones. Use with caution in business logic.
   *
   * @param title - Category title to search for (case-sensitive exact match)
   * @returns Promise<CategoryEntity | null> - Category entity if found, null otherwise
   *
   * @example
   * ```typescript
   * const category = await categoryRepository.findByName('Чоловічий одяг');
   * if (category) {
   *   console.log(`Found category: ${category.title}`);
   * } else {
   *   console.log('Category not found');
   * }
   * ```
   */
  async findByName(title: string): Promise<CategoryEntity | null> {
    // Use TypeORM findOne with exact title match
    // Returns first matching category or null if not found
    return this.repo.findOne({ where: { title } });
  }

  /**
   * Retrieves all non-deleted categories from the database
   *
   * Returns a list of all categories that have not been soft-deleted.
   * The query automatically filters out categories where deleted = true.
   * Returns an empty array if no active categories exist.
   *
   * The results are ordered by the default database ordering
   * (typically by creation date or primary key).
   *
   * @returns Promise<CategoryEntity[]> - Array of all active category entities
   *
   * @example
   * ```typescript
   * const categories = await categoryRepository.findAll();
   * console.log(`Found ${categories.length} active categories`);
   * categories.forEach(cat => {
   *   console.log(`- ${cat.title} (ID: ${cat.id})`);
   * });
   * ```
   */
  async findAll(): Promise<CategoryEntity[]> {
    // Query all categories where deleted flag is false
    // TypeORM automatically filters out soft-deleted records
    return this.repo.find({ where: { deleted: false } });
  }
}
