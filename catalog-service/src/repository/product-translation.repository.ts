import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductTranslationEntity } from './ProductTranslation.entity';

/**
 * Product Translation Repository
 *
 * Handles database operations for product translations.
 */
@Injectable()
export class ProductTranslationRepository {
  constructor(
    @InjectRepository(ProductTranslationEntity)
    private readonly repo: Repository<ProductTranslationEntity>,
  ) {}

  /**
   * Finds translation for a product by locale
   *
   * @param productId - Product ID
   * @param locale - Language code (e.g., 'en', 'uk')
   * @returns Promise<ProductTranslationEntity | null>
   */
  async findByProductIdAndLocale(
    productId: number,
    locale: string,
  ): Promise<ProductTranslationEntity | null> {
    return this.repo.findOne({
      where: { productId, locale },
    });
  }

  /**
   * Finds all translations for a product
   *
   * @param productId - Product ID
   * @returns Promise<ProductTranslationEntity[]>
   */
  async findByProductId(productId: number): Promise<ProductTranslationEntity[]> {
    return this.repo.find({
      where: { productId },
    });
  }

  /**
   * Creates a new translation
   *
   * @param translationData - Translation data
   * @returns ProductTranslationEntity
   */
  create(translationData: Partial<ProductTranslationEntity>): ProductTranslationEntity {
    return this.repo.create(translationData);
  }

  /**
   * Saves a translation to the database
   *
   * @param translation - Translation entity
   * @returns Promise<ProductTranslationEntity>
   */
  async save(translation: ProductTranslationEntity): Promise<ProductTranslationEntity> {
    return this.repo.save(translation);
  }

  /**
   * Saves multiple translations
   *
   * @param translations - Array of translation entities
   * @returns Promise<ProductTranslationEntity[]>
   */
  async saveMany(translations: ProductTranslationEntity[]): Promise<ProductTranslationEntity[]> {
    return this.repo.save(translations);
  }

  /**
   * Finds translations for multiple products
   *
   * @param productIds - Array of product IDs
   * @returns Promise<ProductTranslationEntity[]>
   */
  async findByProductIds(productIds: number[]): Promise<ProductTranslationEntity[]> {
    if (productIds.length === 0) {
      return [];
    }
    return this.repo.find({
      where: productIds.map(productId => ({ productId })),
    });
  }
}
