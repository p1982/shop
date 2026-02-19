import { ConfigService } from '@nestjs/config';

/**
 * Глобальний екземпляр ConfigService для використання поза контекстом NestJS
 */
let globalConfigService: ConfigService | null = null;

/**
 * Встановлює глобальний ConfigService для використання в утилітах
 * Викликається при ініціалізації NestJS додатків
 */
export function setGlobalConfigService(configService: ConfigService): void {
  globalConfigService = configService;
}

/**
 * Отримує значення змінної оточення
 * 
 * Спочатку намагається використати ConfigService (якщо доступний),
 * інакше використовує process.env напряму
 * 
 * @param key - Ключ змінної оточення
 * @param defaultValue - Значення за замовчуванням (опціонально)
 * @returns Значення змінної оточення або значення за замовчуванням
 */
export function config<T = string>(
  key: string,
  defaultValue?: T,
): T | undefined {
  // Спочатку намагаємося використати ConfigService
  if (globalConfigService) {
    const value = defaultValue !== undefined
      ? globalConfigService.get<T>(key, defaultValue)
      : globalConfigService.get<T>(key);
    return value !== undefined ? value : defaultValue;
  }

  // Якщо ConfigService недоступний, використовуємо process.env
  const value = process.env[key];
  
  if (value === undefined) {
    return defaultValue;
  }

  // Спробуємо конвертувати значення до потрібного типу
  if (defaultValue !== undefined) {
    const defaultValueType = typeof defaultValue;
    
    if (defaultValueType === 'boolean') {
      return (value === 'true' || value === '1') as T;
    }
    
    if (defaultValueType === 'number') {
      const num = Number(value);
      return (!isNaN(num) ? num : defaultValue) as T;
    }
  }

  return value as T;
}

/**
 * Перевіряє, чи значення змінної оточення дорівнює заданому значенню
 * 
 * @param key - Ключ змінної оточення
 * @param value - Значення для порівняння
 * @returns true, якщо значення збігається
 */
export function isEnv(key: string, value: string): boolean {
  return config(key) === value;
}

/**
 * Перевіряє, чи NODE_ENV дорівнює 'development'
 */
export function isDevelopment(): boolean {
  return isEnv('NODE_ENV', 'development');
}

/**
 * Перевіряє, чи NODE_ENV дорівнює 'production'
 */
export function isProduction(): boolean {
  return isEnv('NODE_ENV', 'production');
}
