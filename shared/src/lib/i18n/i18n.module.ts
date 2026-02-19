import { Module, Global, Provider, DynamicModule } from '@nestjs/common';
import * as path from 'path';
import { I18nService } from './i18n.service';
import { isDevelopment } from '../config';

/**
 * Interface for nestjs-i18n I18nModule (optional dependency)
 */
interface NestI18nModuleInterface {
  forRoot(options: {
    fallbackLanguage: string;
    loader: unknown;
    loaderOptions: {
      path: string;
      watch: boolean;
    };
  }): DynamicModule;
}

/**
 * Type for nestjs-i18n I18nJsonLoader (optional dependency)
 */
type I18nJsonLoaderType = unknown;

// Try to import nestjs-i18n (optional dependency)
// Use Function constructor to prevent webpack from statically analyzing require()
let NestI18nModule: NestI18nModuleInterface | null = null;
let I18nJsonLoader: I18nJsonLoaderType | null = null;
try {
  // Only try to require nestjs-i18n on server side (Node.js environment)
  if (typeof window === 'undefined' && typeof require !== 'undefined') {
    // Use Function constructor to make require dynamic and prevent webpack analysis
    const dynamicRequire = new Function('moduleName', 'return require(moduleName)');
    const i18nModule = dynamicRequire('nestjs-i18n');
    NestI18nModule = i18nModule.I18nModule as NestI18nModuleInterface;
    I18nJsonLoader = i18nModule.I18nJsonLoader as I18nJsonLoaderType;
  }
} catch {
  // nestjs-i18n not installed - module will work without it
  NestI18nModule = null;
  I18nJsonLoader = null;
}

/**
 * I18n Module for internationalization support
 *
 * This module provides:
 * - Translation loading from JSON files
 * - Language detection from Accept-Language header
 * - Support for 'en' (English) and 'uk' (Ukrainian) locales
 *
 * Marked as @Global() to make I18nService available across all modules.
 *
 * Note: Requires nestjs-i18n package to be installed:
 * npm install nestjs-i18n
 */
@Global()
@Module({
  imports: NestI18nModule
    ? [
        NestI18nModule.forRoot({
          fallbackLanguage: 'en',
          loader: I18nJsonLoader,
          loaderOptions: {
            path: path.join(__dirname),
            watch: isDevelopment(),
          },
        }),
      ]
    : [],
  providers: [
    I18nService,
    // Provide I18nService with token for injection in GlobalExceptionFilter
    {
      provide: 'I18nService',
      useExisting: I18nService,
    } as Provider,
  ],
  exports: [I18nService, 'I18nService'],
})
export class I18nModule {}
