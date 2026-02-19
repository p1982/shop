/**
 * Helper functions for working with multilingual database entities
 */

/**
 * Interface for entities with translations
 */
export interface TranslatableEntity {
  translations?: Array<{
    locale: string;
    title: string;
    description?: string | null;
  }>;
  title?: string | null;
  description?: string | null;
}

/**
 * Gets localized text from an entity with translations
 *
 * @param entity - Entity with translations
 * @param locale - Language code (e.g., 'en', 'uk')
 * @param field - Field to get ('title' or 'description')
 * @param fallbackLocale - Fallback locale if translation not found (default: 'en')
 * @returns Localized text or null
 *
 * @example
 * ```typescript
 * const product = {
 *   id: 1,
 *   title: 'Default Title',
 *   translations: [
 *     { locale: 'en', title: 'English Title' },
 *     { locale: 'uk', title: 'Українська назва' }
 *   ]
 * };
 *
 * getLocalizedText(product, 'uk', 'title'); // 'Українська назва'
 * getLocalizedText(product, 'de', 'title'); // 'English Title' (fallback to 'en')
 * getLocalizedText(product, 'de', 'title', 'uk'); // 'Українська назва' (fallback to 'uk')
 * ```
 */
export function getLocalizedText<T extends TranslatableEntity>(
  entity: T,
  locale: string = 'en',
  field: 'title' | 'description' = 'title',
  fallbackLocale: string = 'en',
): string | null {
  // Спочатку шукаємо переклад для потрібної мови
  const translation = entity.translations?.find((t) => t.locale === locale);

  if (translation) {
    const value = field === 'title' ? translation.title : translation.description;
    if (value) {
      return value;
    }
  }

  // Якщо переклад не знайдено, шукаємо fallback мову
  if (locale !== fallbackLocale) {
    const fallbackTranslation = entity.translations?.find(
      (t) => t.locale === fallbackLocale,
    );

    if (fallbackTranslation) {
      const value =
        field === 'title'
          ? fallbackTranslation.title
          : fallbackTranslation.description;
      if (value) {
        return value;
      }
    }
  }

  // Останній fallback - оригінальне поле
  return field === 'title' ? entity.title || null : entity.description || null;
}

/**
 * Gets localized title from an entity
 *
 * @param entity - Entity with translations
 * @param locale - Language code (e.g., 'en', 'uk')
 * @param fallbackLocale - Fallback locale (default: 'en')
 * @returns Localized title or null
 */
export function getLocalizedTitle<T extends TranslatableEntity>(
  entity: T,
  locale: string = 'en',
  fallbackLocale: string = 'en',
): string | null {
  return getLocalizedText(entity, locale, 'title', fallbackLocale);
}

/**
 * Gets localized description from an entity
 *
 * @param entity - Entity with translations
 * @param locale - Language code (e.g., 'en', 'uk')
 * @param fallbackLocale - Fallback locale (default: 'en')
 * @returns Localized description or null
 */
export function getLocalizedDescription<T extends TranslatableEntity>(
  entity: T,
  locale: string = 'en',
  fallbackLocale: string = 'en',
): string | null {
  return getLocalizedText(entity, locale, 'description', fallbackLocale);
}

/**
 * Checks if a locale is supported
 *
 * @param locale - Language code to check
 * @param supportedLocales - Array of supported locales (default: ['en', 'uk'])
 * @returns true if locale is supported
 */
export function isLocaleSupported(
  locale: string,
  supportedLocales: string[] = ['en', 'uk'],
): boolean {
  return supportedLocales.includes(locale.toLowerCase());
}

/**
 * Normalizes locale code (converts to lowercase)
 *
 * @param locale - Language code
 * @returns Normalized locale code
 */
export function normalizeLocale(locale: string): string {
  return locale.toLowerCase();
}
