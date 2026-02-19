# Керівництво з багатомовності в базі даних

Цей документ описує, як працює багатомовність (i18n) для даних у базі даних.

## Архітектура

Для зберігання багатомовних даних використовується підхід з окремими таблицями перекладів:

- `product_translations` - переклади для продуктів
- `category_translations` - переклади для категорій

Кожна таблиця перекладів містить:
- `id` - унікальний ідентифікатор
- `productId` / `categoryId` - посилання на основну сутність
- `locale` - код мови (ISO 639-1, наприклад: 'en', 'uk')
- `title` - переклад назви
- `description` - переклад опису (тільки для продуктів)

## Структура таблиць

### Product Translations

```sql
CREATE TABLE product_translations (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  locale VARCHAR(5) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(product_id, locale)
);
```

### Category Translations

```sql
CREATE TABLE category_translations (
  id SERIAL PRIMARY KEY,
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  locale VARCHAR(5) NOT NULL,
  title VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(category_id, locale)
);
```

## Використання

### 1. Створення продукту з перекладами

```typescript
import { ProductEntity } from './repository/Product.entity';
import { ProductTranslationEntity } from './repository/ProductTranslation.entity';
import { ProductRepository } from './repository/product.repository';
import { ProductTranslationRepository } from './repository/product-translation.repository';

@Injectable()
export class ProductService {
  constructor(
    private readonly productRepo: ProductRepository,
    private readonly translationRepo: ProductTranslationRepository,
  ) {}

  async createProduct(data: {
    price: number;
    categoryId: number;
    translations: {
      locale: string;
      title: string;
      description?: string;
    }[];
  }) {
    // Створюємо продукт (без title та description)
    const product = this.productRepo.create({
      price: data.price,
      categoryId: data.categoryId,
      title: null, // Використовуємо переклади замість цього
      description: null,
    });

    const savedProduct = await this.productRepo.save(product);

    // Створюємо переклади
    const translations = data.translations.map((t) =>
      this.translationRepo.create({
        productId: savedProduct.id,
        locale: t.locale,
        title: t.title,
        description: t.description || null,
      }),
    );

    await this.translationRepo.saveMany(translations);

    return savedProduct;
  }
}
```

### 2. Отримання продукту з перекладом

```typescript
async getProductWithTranslation(productId: number, locale: string = 'en') {
  const product = await this.productRepo.findById(productId);
  if (!product) {
    return null;
  }

  // Отримуємо переклад для потрібної мови
  const translation = await this.translationRepo.findByProductIdAndLocale(
    productId,
    locale,
  );

  // Якщо переклад не знайдено, використовуємо fallback (title/description з продукту)
  return {
    ...product,
    title: translation?.title || product.title || 'Untitled',
    description: translation?.description || product.description || null,
    locale,
  };
}
```

### 3. Отримання всіх продуктів з перекладами

```typescript
async getAllProductsWithTranslations(locale: string = 'en') {
  const products = await this.productRepo.findAll();

  // Отримуємо всі переклади для всіх продуктів одним запитом
  const productIds = products.map((p) => p.id);
  const allTranslations = await this.translationRepo
    .createQueryBuilder('translation')
    .where('translation.productId IN (:...ids)', { ids: productIds })
    .andWhere('translation.locale = :locale', { locale })
    .getMany();

  // Створюємо мапу для швидкого доступу
  const translationMap = new Map(
    allTranslations.map((t) => [t.productId, t]),
  );

  // Об'єднуємо продукти з перекладами
  return products.map((product) => {
    const translation = translationMap.get(product.id);
    return {
      ...product,
      title: translation?.title || product.title || 'Untitled',
      description: translation?.description || product.description || null,
      locale,
    };
  });
}
```

### 4. Оновлення перекладу

```typescript
async updateProductTranslation(
  productId: number,
  locale: string,
  data: { title?: string; description?: string },
) {
  let translation = await this.translationRepo.findByProductIdAndLocale(
    productId,
    locale,
  );

  if (!translation) {
    // Створюємо новий переклад, якщо його немає
    translation = this.translationRepo.create({
      productId,
      locale,
      title: data.title || '',
      description: data.description || null,
    });
  } else {
    // Оновлюємо існуючий переклад
    if (data.title !== undefined) {
      translation.title = data.title;
    }
    if (data.description !== undefined) {
      translation.description = data.description;
    }
  }

  return this.translationRepo.save(translation);
}
```

### 5. Helper функція для отримання локалізованого тексту

```typescript
// shared/src/lib/i18n/database-i18n-helper.ts
export function getLocalizedText<T extends { translations?: Array<{ locale: string; title: string; description?: string | null }>; title?: string | null; description?: string | null }>(
  entity: T,
  locale: string = 'en',
  field: 'title' | 'description' = 'title',
): string | null {
  // Спочатку шукаємо переклад
  const translation = entity.translations?.find((t) => t.locale === locale);
  
  if (translation) {
    return field === 'title' ? translation.title : (translation.description || null);
  }

  // Fallback на оригінальне поле
  return field === 'title' ? (entity.title || null) : (entity.description || null);
}
```

## Міграція існуючих даних

Якщо у вас вже є продукти/категорії з даними в полях `title` та `description`, можна створити міграцію:

```typescript
// catalog-service/src/database/migrations/migrate-to-translations.ts
async function migrateExistingData() {
  // Отримуємо всі продукти з title/description
  const products = await productRepo.find({
    where: { title: Not(IsNull()) },
  });

  for (const product of products) {
    // Створюємо переклад для англійської мови з існуючих даних
    await translationRepo.save(
      translationRepo.create({
        productId: product.id,
        locale: 'en',
        title: product.title || '',
        description: product.description || null,
      }),
    );
  }
}
```

## Переваги цього підходу

1. **Гнучкість** - легко додавати нові мови без зміни структури таблиць
2. **Масштабованість** - підтримка будь-якої кількості мов
3. **Індексація** - можна індексувати переклади окремо
4. **Запити** - можна шукати по перекладах без JOIN до основної таблиці
5. **Зворотна сумісність** - поля `title` та `description` залишаються як fallback

## Рекомендації

1. **Завжди вказуйте locale** при отриманні даних з API
2. **Використовуйте fallback** на оригінальні поля, якщо переклад не знайдено
3. **Кешуйте переклади** для покращення продуктивності
4. **Валідуйте locale** перед збереженням (дозволені тільки підтримувані мови)

## Підтримувані мови

- `en` - Англійська (за замовчуванням)
- `uk` - Українська

Для додавання нової мови просто додайте нові записи в таблиці перекладів з відповідним `locale`.
