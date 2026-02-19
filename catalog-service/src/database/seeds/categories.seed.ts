import { DataSource } from 'typeorm';
import { CategoryEntity } from '../../repository/Category.entity';
import { CategoryTranslationEntity } from '../../repository/CategoryTranslation.entity';

/**
 * Seed file for creating initial categories of clothing products
 *
 * This seed creates 10 categories of clothing goods:
 * - Чоловічий одяг (Men's Clothing)
 * - Жіночий одяг (Women's Clothing)
 * - Дитячий одяг (Kids' Clothing)
 * - Взуття (Footwear)
 * - Аксесуари (Accessories)
 * - Спортивний одяг (Sportswear)
 * - Верхній одяг (Outerwear)
 * - Білизна (Underwear)
 * - Одяг для дому (Homewear)
 * - Спеціальний одяг (Special Occasion)
 */
export async function seedCategories(dataSource: DataSource): Promise<void> {
  const categoryRepository = dataSource.getRepository(CategoryEntity);
  const categoryTranslationRepository = dataSource.getRepository(CategoryTranslationEntity);

  // Check if categories already exist
  const existingCategories = await categoryRepository.count({
    where: { deleted: false },
  });
  if (existingCategories > 0) {
    console.log(
      `✅ Categories already exist (${existingCategories} active categories). Skipping seed.`,
    );
    return;
  }

  // Category data with translations (20 categories)
  const categoriesData: Array<{
    titleUk: string;
    titleEn: string;
  }> = [
    { titleUk: "Чоловічий одяг", titleEn: "Men's Clothing" },
    { titleUk: "Жіночий одяг", titleEn: "Women's Clothing" },
    { titleUk: "Дитячий одяг", titleEn: "Kids' Clothing" },
    { titleUk: "Взуття", titleEn: "Footwear" },
    { titleUk: "Аксесуари", titleEn: "Accessories" },
    { titleUk: "Спортивний одяг", titleEn: "Sportswear" },
    { titleUk: "Верхній одяг", titleEn: "Outerwear" },
    { titleUk: "Білизна", titleEn: "Underwear" },
    { titleUk: "Одяг для дому", titleEn: "Homewear" },
    { titleUk: "Спеціальний одяг", titleEn: "Special Occasion" },
    { titleUk: "Костюми", titleEn: "Suits" },
    { titleUk: "Штани", titleEn: "Pants" },
    { titleUk: "Спідниці", titleEn: "Skirts" },
    { titleUk: "Светри та кардигани", titleEn: "Sweaters & Cardigans" },
    { titleUk: "Шорти", titleEn: "Shorts" },
    { titleUk: "Плаття", titleEn: "Dresses" },
    { titleUk: "Блузки та сорочки", titleEn: "Blouses & Shirts" },
    { titleUk: "Куртки та пальто", titleEn: "Jackets & Coats" },
    { titleUk: "Сумки та рюкзаки", titleEn: "Bags & Backpacks" },
    { titleUk: "Головні убори", titleEn: "Headwear" },
  ];

  // Create categories (with title as fallback)
  const categories: Partial<CategoryEntity>[] = categoriesData.map(data => ({
    title: data.titleUk, // Fallback for backward compatibility
    deleted: false,
  }));

  // Insert categories
  const createdCategories = categoryRepository.create(categories);
  await categoryRepository.save(createdCategories);

  // Create translations for each category
  const translations: Partial<CategoryTranslationEntity>[] = [];
  createdCategories.forEach((category, index) => {
    if (!category.id) {
      console.warn(`⚠️  Category at index ${index} has no ID, skipping translation`);
      return;
    }
    const categoryData = categoriesData[index];
    // Ukrainian translation
    translations.push({
      categoryId: category.id,
      locale: 'uk',
      title: categoryData.titleUk,
    });
    // English translation
    translations.push({
      categoryId: category.id,
      locale: 'en',
      title: categoryData.titleEn,
    });
  });

  // Insert translations
  const createdTranslations = categoryTranslationRepository.create(translations);
  await categoryTranslationRepository.save(createdTranslations);

  console.log(
    `✅ Successfully seeded ${createdCategories.length} categories`,
  );
  console.log(
    `✅ Successfully seeded ${createdTranslations.length} category translations (${createdTranslations.length / 2} categories × 2 locales)`,
  );
  console.log('Categories created:');
  createdCategories.forEach((category, index) => {
    const categoryData = categoriesData[index];
    console.log(`  ${index + 1}. ${categoryData.titleUk} / ${categoryData.titleEn} (ID: ${category.id})`);
  });
}

/**
 * Main seed function that can be run independently
 * Usage: npx ts-node src/database/seeds/categories.seed.ts
 */
export async function runSeed(): Promise<void> {
  const { DataSource } = await import('typeorm');
  const { ConfigService } = await import('@nestjs/config');
  const { config } = await import('dotenv');
  const { CategoryEntity } = await import('../../repository/Category.entity');

  config();
  const configService = new ConfigService();

  // Create DataSource with CategoryEntity and CategoryTranslationEntity
  const { CategoryTranslationEntity } = await import('../../repository/CategoryTranslation.entity');
  const dataSource = new DataSource({
    type: 'postgres',
    host: configService.get<string>('DB_HOST') || 'localhost',
    port: configService.get<number>('DB_PORT') || 5432,
    username: configService.get<string>('DB_USER') || 'postgres',
    password: configService.get<string>('DB_PASSWORD') || 'postgres',
    database: configService.get<string>('DB_NAME') || 'shop_catalog',
    synchronize: false, // Don't auto-sync in seed
    logging: true,
    entities: [CategoryEntity, CategoryTranslationEntity],
  });

  try {
    await dataSource.initialize();
    console.log('📦 Database connection established');

    await seedCategories(dataSource);

    await dataSource.destroy();
    console.log('✅ Seed completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error running seed:', error);
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
    process.exit(1);
  }
}

// Run seed if this file is executed directly
if (require.main === module) {
  runSeed();
}
