import { CategoryEntity } from '../repository/Category.entity';
import { ProductEntity } from '../repository/Product.entity';
import { CategoryTranslationEntity } from '../repository/CategoryTranslation.entity';
import { ProductTranslationEntity } from '../repository/ProductTranslation.entity';

/**
 * Helper function to get localized text for categories
 * 
 * @param category - Category entity with translations
 * @param locale - Language code (e.g., 'en', 'uk')
 * @param field - Field to localize ('title')
 * @returns Localized text or fallback
 */
export function getLocalizedCategoryText(
  category: CategoryEntity & { translations?: CategoryTranslationEntity[] },
  locale = 'en',
  field: 'title' = 'title',
): string | null {
  // First, try to find translation
  const translation = category.translations?.find((t) => t.locale === locale);
  
  if (translation) {
    return field === 'title' ? translation.title : null;
  }

  // Fallback to original field
  return field === 'title' ? (category.title || null) : null;
}

/**
 * Helper function to get localized text for products
 * 
 * @param product - Product entity with translations
 * @param locale - Language code (e.g., 'en', 'uk')
 * @param field - Field to localize ('title' or 'description')
 * @returns Localized text or fallback
 */
export function getLocalizedProductText(
  product: ProductEntity & { translations?: ProductTranslationEntity[] },
  locale = 'en',
  field: 'title' | 'description' = 'title',
): string | null {
  // First, try to find translation
  const translation = product.translations?.find((t) => t.locale === locale);
  
  if (translation) {
    return field === 'title' 
      ? translation.title 
      : (translation.description || null);
  }

  // Fallback to original field
  return field === 'title' 
    ? (product.title || null) 
    : (product.description || null);
}

/**
 * Applies localization to a category entity
 * 
 * @param category - Category entity with translations
 * @param locale - Language code (e.g., 'en', 'uk')
 * @returns Category with localized title
 */
export function localizeCategory(
  category: CategoryEntity & { translations?: CategoryTranslationEntity[] },
  locale = 'en',
): Omit<CategoryEntity, 'translations'> {
  const localizedTitle = getLocalizedCategoryText(category, locale, 'title');
  // Remove translations field after localization - it's internal data, not needed in API response
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { translations, ...categoryWithoutTranslations } = category;
  return {
    ...categoryWithoutTranslations,
    title: localizedTitle,
  };
}

/**
 * Applies localization to a product entity
 * 
 * @param product - Product entity with translations
 * @param locale - Language code (e.g., 'en', 'uk')
 * @returns Product with localized title and description
 */
export function localizeProduct(
  product: ProductEntity & { translations?: ProductTranslationEntity[] },
  locale = 'en',
): Omit<ProductEntity, 'translations'> {
  const localizedTitle = getLocalizedProductText(product, locale, 'title');
  const localizedDescription = getLocalizedProductText(product, locale, 'description');
  // Remove translations field after localization - it's internal data, not needed in API response
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { translations, ...productWithoutTranslations } = product;
  
  // Filter out deleted images and sort by order
  const filteredImages = product.images
    ? product.images
        .filter(img => !img.deleted)
        .sort((a, b) => a.order - b.order)
    : [];
  
  return {
    ...productWithoutTranslations,
    title: localizedTitle,
    description: localizedDescription,
    images: filteredImages,
  };
}

/**
 * Normalizes locale code
 * 
 * @param locale - Locale string from Accept-Language header or query param
 * @returns Normalized locale ('en' or 'uk', defaults to 'en')
 */
export function normalizeLocale(locale?: string) {
  if (!locale) {
    return 'en';
  }
  
  const normalized = locale.toLowerCase().split('-')[0]; // 'en-US' -> 'en'
  
  // Only support 'en' and 'uk'
  if (normalized === 'uk' || normalized === 'ua') {
    return 'uk';
  }
  
  return 'en'; // Default to English
}
