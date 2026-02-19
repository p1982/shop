# Database Seeds

Ця директорія містить seed файли для заповнення бази даних початковими даними.

## Категорії товарів

Файл `categories.seed.ts` створює 10 категорій одягу та аксесуарів:

1. **Чоловічий одяг** - одяг для чоловіків
2. **Жіночий одяг** - одяг для жінок
3. **Дитячий одяг** - одяг для дітей
4. **Взуття** - взуття для всієї родини
5. **Аксесуари** - сумки, ремені, капелюхи та інші аксесуари
6. **Спортивний одяг** - одяг для спорту та активного відпочинку
7. **Верхній одяг** - куртки, пальта, плащі
8. **Білизна** - нижня білизна та піжами
9. **Одяг для дому** - домашній одяг та халати
10. **Спеціальний одяг** - одяг для особливих випадків

## Автоматичний Seed

Категорії автоматично перевіряються та створюються при запуску `catalog-service`.
Сервіс `DatabaseSeedService` виконує перевірку та seed через lifecycle hook `OnModuleInit`.

## Використання

### Через ts-node (рекомендовано)

```bash
# З кореня проекту
cd catalog-service
npx ts-node src/database/seeds/categories.seed.ts
```

Або з кореня monorepo:

```bash
npx ts-node catalog-service/src/database/seeds/categories.seed.ts
```

### Через Nx

Додайте до `catalog-service/project.json`:

```json
{
  "targets": {
    "seed": {
      "executor": "nx:run-commands",
      "options": {
        "command": "ts-node src/database/seeds/categories.seed.ts",
        "cwd": "catalog-service"
      }
    }
  }
}
```

Потім запустіть:

```bash
nx run catalog-service:seed
```

### Програмно

```typescript
import { seedCategories } from './database/seeds/categories.seed';
import { DataSource } from 'typeorm';
import { CategoryEntity } from '../repository/Category.entity';

const dataSource = new DataSource({
  // ... конфігурація БД
  entities: [CategoryEntity],
});

await dataSource.initialize();
await seedCategories(dataSource);
await dataSource.destroy();
```

## Змінні середовища

Переконайтеся, що у вас налаштовані змінні середовища в `.env` файлі:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=shop_catalog
```

## Фото для сіда продуктів

Зображення для сіда продуктів кладіть у папку:

**`uploads/seed/`** (у корені монорепо)

- У БД зберігається **відносний шлях**: `/api/uploads/seed/<ім'я_файлу>` (не повний URL). Фронт підставляє base URL при потребі.
- API Gateway віддає вміст `uploads/` за префіксом `/api/uploads/`, тому фото доступні за адресою:
  - `https://<BASE_URL>/api/uploads/seed/<ім'я_файлу>`
- Сід у `products.seed.ts` використовує **захардкоджений список** імен файлів з цієї папки; зображення призначаються продуктам **у довільному порядку з можливим повторенням**.
- Якщо додаєте нові файли в `uploads/seed/`, потрібно дописати їхні імена в масив `SEED_IMAGE_FILENAMES` у `products.seed.ts`.

## Примітки

- Seed файл перевіряє, чи вже існують категорії, щоб уникнути дублікатів
- Всі категорії створюються з `deleted: false`
- Timestamps (`createdAt`, `updatedAt`) встановлюються автоматично TypeORM
