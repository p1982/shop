# Backend i18n Setup Guide

Цей проект використовує `@nestjs/i18n` для підтримки інтернаціоналізації на бекенді.

## Встановлення

Спочатку потрібно встановити пакет:

```bash
npm install nestjs-i18n
```

## Структура

```
shared/src/lib/i18n/
├── en.json          # Англійські переклади помилок
├── uk.json          # Українські переклади помилок
├── i18n.module.ts   # Модуль i18n
├── i18n.service.ts   # Обгортка для I18nService
└── i18n-helper.ts    # Допоміжні функції для визначення мови
```

## Як це працює

1. **I18nModule** - Глобальний модуль, який завантажує переклади з JSON файлів
2. **LoggingMiddleware** - Визначає мову з заголовка `Accept-Language` або query параметра `lang`
3. **GlobalExceptionFilter** - Локалізує повідомлення про помилки перед відправкою клієнту
4. **I18nService** - Надає методи для отримання перекладів

## Налаштування

### 1. Додати I18nModule до AppModule

```typescript
import { I18nModule } from '@shop/shared';

@Module({
  imports: [
    I18nModule, // Додати цей модуль
    // ... інші модулі
  ],
})
export class AppModule {}
```

### 2. Використання в сервісах

```typescript
import { I18nService } from '@shop/shared';

@Injectable()
export class MyService {
  constructor(private readonly i18n: I18nService) {}

  async someMethod(lang: string = 'en') {
    const errorMessage = await this.i18n.translateError('USER_NOT_FOUND', lang);
    // Поверне "User not found" для 'en' або "Користувач не знайдений" для 'uk'
  }
}
```

### 3. Визначення мови з запиту

Мова автоматично визначається з:
- Query параметра `?lang=uk`
- Заголовка `Accept-Language: uk,en;q=0.9`
- За замовчуванням: `en`

## Додавання нових перекладів

1. Додайте ключ до `shared/src/lib/i18n/en.json`:
```json
{
  "errors": {
    "NEW_ERROR": "New error message"
  }
}
```

2. Додайте переклад до `shared/src/lib/i18n/uk.json`:
```json
{
  "errors": {
    "NEW_ERROR": "Нове повідомлення про помилку"
  }
}
```

3. Додайте помилку до `shared/src/lib/errors.ts`:
```typescript
export const ERROR_MESSAGES = {
  // ...
  NEW_ERROR: {
    status: HttpStatus.BAD_REQUEST,
    message: 'New error message',
    error: 'Bad Request',
  },
} as const;
```

## Підтримувані мови

- `en` - Англійська (за замовчуванням)
- `uk` - Українська

## Автоматична локалізація помилок

`GlobalExceptionFilter` автоматично локалізує всі помилки на основі мови з запиту:

- Якщо клієнт надсилає `Accept-Language: uk`, помилки будуть українською
- Якщо клієнт надсилає `Accept-Language: en`, помилки будуть англійською
- Якщо мова не вказана, використовується `en`

## Приклад використання

### В контролері

```typescript
import { Request } from 'express';
import { getLanguageFromRequest } from '@shop/shared';

@Controller()
export class MyController {
  @Get()
  async getData(@Req() req: Request) {
    const lang = getLanguageFromRequest(req.headers, req.query);
    // Використовуйте lang для локалізації
  }
}
```

### В сервісі

```typescript
import { I18nService } from '@shop/shared';

@Injectable()
export class MyService {
  constructor(private readonly i18n: I18nService) {}

  async getMessage(lang: string) {
    return await this.i18n.translate('errors.USER_NOT_FOUND', lang);
  }
}
```

## Інтеграція з фронтендом

Фронтенд надсилає мову через:
1. Заголовок `Accept-Language` (автоматично додається браузером)
2. Query параметр `?lang=uk` (якщо потрібно перевизначити)

Бекенд автоматично визначає мову та повертає локалізовані повідомлення про помилки.
