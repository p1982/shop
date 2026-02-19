import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';

/**
 * Script to check if categories and products have translations in database
 * 
 * This script checks:
 * - How many categories exist
 * - How many categories have translations (en, uk)
 * - How many products exist
 * - How many products have translations (en, uk)
 * 
 * Usage: npx ts-node catalog-service/src/database/seeds/check-translations.ts
 */
async function checkTranslations(): Promise<void> {
  config();
  const configService = new ConfigService();

  const dataSource = new DataSource({
    type: 'postgres',
    host: configService.get<string>('DB_HOST') || 'localhost',
    port: configService.get<number>('DB_PORT') || 5432,
    username: configService.get<string>('DB_USER') || 'postgres',
    password: configService.get<string>('DB_PASSWORD') || 'postgres',
    database: configService.get<string>('DB_NAME') || 'shop_catalog',
    synchronize: false,
    logging: false,
    // Use SQL queries directly instead of entities to avoid decorator issues
  });

  try {
    await dataSource.initialize();
    console.log('📦 Database connection established\n');

    // Use raw SQL queries to avoid entity decorator issues
    const queryRunner = dataSource.createQueryRunner();

    // Check Categories
    console.log('📋 Checking Categories...');
    const allCategories = await queryRunner.query(
      'SELECT id, title FROM categories WHERE deleted = false'
    );
    console.log(`   Total categories: ${allCategories.length}`);

    const categoryTranslations = await queryRunner.query(
      'SELECT "categoryId", locale FROM category_translations'
    );
    const categoryTranslationsByLocale = {
      en: categoryTranslations.filter((t: { locale: string }) => t.locale === 'en').length,
      uk: categoryTranslations.filter((t: { locale: string }) => t.locale === 'uk').length,
    };

    console.log(`   Category translations:`);
    console.log(`     - English (en): ${categoryTranslationsByLocale.en}`);
    console.log(`     - Ukrainian (uk): ${categoryTranslationsByLocale.uk}`);

    // Check which categories have translations
    const categoriesWithTranslations = new Set(
      categoryTranslations.map((t: { categoryId: number }) => t.categoryId)
    );
    const categoriesWithoutTranslations = allCategories.filter(
      (c: { id: number }) => !categoriesWithTranslations.has(c.id)
    );

    if (categoriesWithoutTranslations.length > 0) {
      console.log(`\n   ⚠️  Categories WITHOUT translations (${categoriesWithoutTranslations.length}):`);
      categoriesWithoutTranslations.forEach((cat: { id: number; title: string }) => {
        console.log(`     - ID ${cat.id}: "${cat.title}"`);
      });
    } else {
      console.log(`\n   ✅ All categories have translations`);
    }

    // Check which categories have both en and uk
    const categoriesWithBothLocales = allCategories.filter((cat: { id: number }) => {
      const translations = categoryTranslations.filter((t: { categoryId: number }) => t.categoryId === cat.id);
      const hasEn = translations.some((t: { locale: string }) => t.locale === 'en');
      const hasUk = translations.some((t: { locale: string }) => t.locale === 'uk');
      return hasEn && hasUk;
    });

    console.log(`\n   Categories with BOTH en and uk: ${categoriesWithBothLocales.length}/${allCategories.length}`);
    if (categoriesWithBothLocales.length < allCategories.length) {
      const missingBoth = allCategories.filter((cat: { id: number }) => {
        const translations = categoryTranslations.filter((t: { categoryId: number }) => t.categoryId === cat.id);
        const hasEn = translations.some((t: { locale: string }) => t.locale === 'en');
        const hasUk = translations.some((t: { locale: string }) => t.locale === 'uk');
        return !(hasEn && hasUk);
      });
      console.log(`   Categories missing one or both locales:`);
      missingBoth.forEach((cat: { id: number; title: string }) => {
        const translations = categoryTranslations.filter((t: { categoryId: number }) => t.categoryId === cat.id);
        const locales = translations.map((t: { locale: string }) => t.locale).join(', ') || 'none';
        console.log(`     - ID ${cat.id}: "${cat.title}" (has: ${locales || 'none'})`);
      });
    }

    // Check Products
    console.log('\n📦 Checking Products...');
    const allProducts = await queryRunner.query(
      'SELECT id, title FROM products WHERE deleted = false'
    );
    console.log(`   Total products: ${allProducts.length}`);

    const productTranslations = await queryRunner.query(
      'SELECT "productId", locale FROM product_translations'
    );
    const productTranslationsByLocale = {
      en: productTranslations.filter((t: { locale: string }) => t.locale === 'en').length,
      uk: productTranslations.filter((t: { locale: string }) => t.locale === 'uk').length,
    };

    console.log(`   Product translations:`);
    console.log(`     - English (en): ${productTranslationsByLocale.en}`);
    console.log(`     - Ukrainian (uk): ${productTranslationsByLocale.uk}`);

    // Check which products have translations
    const productsWithTranslations = new Set(
      productTranslations.map((t: { productId: number }) => t.productId)
    );
    const productsWithoutTranslations = allProducts.filter(
      (p: { id: number }) => !productsWithTranslations.has(p.id)
    );

    if (productsWithoutTranslations.length > 0) {
      console.log(`\n   ⚠️  Products WITHOUT translations (${productsWithoutTranslations.length}):`);
      productsWithoutTranslations.slice(0, 10).forEach((prod: { id: number; title: string }) => {
        console.log(`     - ID ${prod.id}: "${prod.title}"`);
      });
      if (productsWithoutTranslations.length > 10) {
        console.log(`     ... and ${productsWithoutTranslations.length - 10} more`);
      }
    } else {
      console.log(`\n   ✅ All products have translations`);
    }

    // Check which products have both en and uk
    const productsWithBothLocales = allProducts.filter((prod: { id: number }) => {
      const translations = productTranslations.filter((t: { productId: number }) => t.productId === prod.id);
      const hasEn = translations.some((t: { locale: string }) => t.locale === 'en');
      const hasUk = translations.some((t: { locale: string }) => t.locale === 'uk');
      return hasEn && hasUk;
    });

    console.log(`\n   Products with BOTH en and uk: ${productsWithBothLocales.length}/${allProducts.length}`);
    if (productsWithBothLocales.length < allProducts.length) {
      const missingBoth = allProducts.filter((prod: { id: number }) => {
        const translations = productTranslations.filter((t: { productId: number }) => t.productId === prod.id);
        const hasEn = translations.some((t: { locale: string }) => t.locale === 'en');
        const hasUk = translations.some((t: { locale: string }) => t.locale === 'uk');
        return !(hasEn && hasUk);
      });
      console.log(`   Products missing one or both locales: ${missingBoth.length}`);
      if (missingBoth.length <= 10) {
        missingBoth.forEach((prod: { id: number; title: string }) => {
          const translations = productTranslations.filter((t: { productId: number }) => t.productId === prod.id);
          const locales = translations.map((t: { locale: string }) => t.locale).join(', ') || 'none';
          console.log(`     - ID ${prod.id}: "${prod.title}" (has: ${locales || 'none'})`);
        });
      } else {
        missingBoth.slice(0, 5).forEach((prod: { id: number; title: string }) => {
          const translations = productTranslations.filter((t: { productId: number }) => t.productId === prod.id);
          const locales = translations.map((t: { locale: string }) => t.locale).join(', ') || 'none';
          console.log(`     - ID ${prod.id}: "${prod.title}" (has: ${locales || 'none'})`);
        });
        console.log(`     ... and ${missingBoth.length - 5} more`);
      }
    }

    // Summary
    console.log('\n📊 Summary:');
    console.log(`   Categories: ${allCategories.length} total`);
    console.log(`     - With translations: ${categoriesWithTranslations.size}`);
    console.log(`     - With both en & uk: ${categoriesWithBothLocales.length}`);
    console.log(`   Products: ${allProducts.length} total`);
    console.log(`     - With translations: ${productsWithTranslations.size}`);
    console.log(`     - With both en & uk: ${productsWithBothLocales.length}`);

    if (
      categoriesWithBothLocales.length === allCategories.length &&
      productsWithBothLocales.length === allProducts.length
    ) {
      console.log('\n✅ All categories and products have translations for both languages!');
    } else {
      console.log('\n⚠️  Some categories or products are missing translations.');
      console.log('   Consider running a migration script to add missing translations.');
    }

    await queryRunner.release();
    await dataSource.destroy();
    console.log('\n✅ Check completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error checking translations:', error);
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
    process.exit(1);
  }
}

// Run check if this file is executed directly
checkTranslations();
