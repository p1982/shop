import { Injectable, Optional } from '@nestjs/common';

/**
 * Interface for nestjs-i18n I18nService (optional dependency)
 */
interface NestI18nServiceInterface {
  translate(key: string, options: { lang: string; args?: Record<string, unknown> }): string | Promise<string>;
  lang?: string;
}

// Try to import nestjs-i18n (optional dependency)
// Use Function constructor to prevent webpack from statically analyzing require()
let NestI18nService: NestI18nServiceInterface | null = null;
try {
  // Only try to require nestjs-i18n on server side (Node.js environment)
  if (typeof window === 'undefined' && typeof require !== 'undefined') {
    // Use Function constructor to make require dynamic and prevent webpack analysis
    const dynamicRequire = new Function('moduleName', 'return require(moduleName)');
    const i18nModule = dynamicRequire('nestjs-i18n');
    NestI18nService = i18nModule.I18nService as NestI18nServiceInterface;
  }
} catch {
  // nestjs-i18n not installed - service will work without it
  NestI18nService = null;
}

/**
 * I18n Service wrapper for accessing translations
 *
 * This service provides a simple interface for getting localized messages
 * across all microservices. It wraps NestJS I18nService and provides
 * type-safe access to translation keys.
 *
 * Note: Requires nestjs-i18n package to be installed for full functionality.
 */
@Injectable()
export class I18nService {
  constructor(@Optional() private readonly i18n?: NestI18nServiceInterface | null) {}

  /**
   * Get a translated message by key
   *
   * @param key - Translation key (e.g., 'errors.USER_NOT_FOUND')
   * @param lang - Language code (e.g., 'en', 'uk'). Defaults to 'en'
   * @param args - Optional arguments for interpolation
   * @returns Translated message string
   */
  async translate(
    key: string,
    lang?: string,
    args?: Record<string, unknown>,
  ): Promise<string> {
    if (!this.i18n) {
      // Fallback if i18n is not available
      return key;
    }
    
    try {
      const result = this.i18n.translate(key, {
        lang: lang || 'en',
        args,
      });
      return typeof result === 'string' ? result : await result;
    } catch {
      // Fallback to key if translation fails
      return key;
    }
  }

  /**
   * Get an error message by error code
   *
   * @param errorCode - Error code from ERROR_MESSAGES (e.g., 'USER_NOT_FOUND')
   * @param lang - Language code (e.g., 'en', 'uk'). Defaults to 'en'
   * @returns Translated error message
   */
  async translateError(
    errorCode: string,
    lang?: string,
  ): Promise<string> {
    return this.translate(`errors.${errorCode}`, lang);
  }

  /**
   * Get current language from request context
   *
   * @returns Current language code
   */
  getCurrentLanguage(): string {
    return this.i18n?.lang || 'en';
  }
}
