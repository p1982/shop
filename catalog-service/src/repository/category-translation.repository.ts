import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryTranslationEntity } from './CategoryTranslation.entity';

/**
 * Category Translation Repository
 *
 * Handles database operations for category translations.
 */
@Injectable()
export class CategoryTranslationRepository {
  constructor(
    @InjectRepository(CategoryTranslationEntity)
    private readonly repo: Repository<CategoryTranslationEntity>,
  ) {}

  /**
   * Finds translation for a category by locale
   *
   * @param categoryId - Category ID
   * @param locale - Language code (e.g., 'en', 'uk')
   * @returns Promise<CategoryTranslationEntity | null>
   */
  async findByCategoryIdAndLocale(
    categoryId: number,
    locale: string,
  ): Promise<CategoryTranslationEntity | null> {
    return this.repo.findOne({
      where: { categoryId, locale },
    });
  }

  /**
   * Finds all translations for a category
   *
   * @param categoryId - Category ID
   * @returns Promise<CategoryTranslationEntity[]>
   */
  async findByCategoryId(categoryId: number): Promise<CategoryTranslationEntity[]> {
    return this.repo.find({
      where: { categoryId },
    });
  }

  /**
   * Creates a new translation
   *
   * @param translationData - Translation data
   * @returns CategoryTranslationEntity
   */
  create(translationData: Partial<CategoryTranslationEntity>): CategoryTranslationEntity {
    return this.repo.create(translationData);
  }

  /**
   * Saves a translation to the database
   *
   * @param translation - Translation entity
   * @returns Promise<CategoryTranslationEntity>
   */
  async save(translation: CategoryTranslationEntity): Promise<CategoryTranslationEntity> {
    return this.repo.save(translation);
  }

  /**
   * Saves multiple translations
   *
   * @param translations - Array of translation entities
   * @returns Promise<CategoryTranslationEntity[]>
   */
  async saveMany(translations: CategoryTranslationEntity[]): Promise<CategoryTranslationEntity[]> {
    return this.repo.save(translations);
  }

  /**
   * Finds translations for multiple categories
   *
   * @param categoryIds - Array of category IDs
   * @returns Promise<CategoryTranslationEntity[]>
   */
  async findByCategoryIds(categoryIds: number[]): Promise<CategoryTranslationEntity[]> {
    if (categoryIds.length === 0) {
      return [];
    }
    return this.repo.find({
      where: categoryIds.map(categoryId => ({ categoryId })),
    });
  }
}
