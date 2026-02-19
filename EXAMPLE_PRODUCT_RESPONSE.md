# Приклад відповіді отримання одного продукта

## Endpoint
```
GET /api/products/:id
```

## Запит
```http
GET /api/products/1
Accept-Language: uk
Authorization: Bearer <token> (опціонально, для отримання isFavorite)
```

## Відповідь (успішна)

### Структура відповіді
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Назва продукта українською",
    "description": "Опис продукта українською мовою. Детальна інформація про продукт.",
    "price": 1299.99,
    "categoryId": 5,
    "images": [
      {
        "id": 1,
        "imgUrl": "https://example.com/images/product-1-main.jpg",
        "alt": "Головне зображення продукта",
        "productId": 1,
        "order": 0,
        "deleted": false,
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z"
      },
      {
        "id": 2,
        "imgUrl": "https://example.com/images/product-1-side.jpg",
        "alt": "Бічне зображення продукта",
        "productId": 1,
        "order": 1,
        "deleted": false,
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "deleted": false,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-20T14:45:00.000Z",
    "isFavorite": true
  }
}
```

## Відповідь (помилка - продукт не знайдено)

```json
{
  "success": false,
  "error": "PRODUCT_NOT_FOUND",
  "statusCode": 404,
  "message": "Product not found"
}
```

## Опис полів

### Основна структура (ApiResponse)
- `success` (boolean) - чи успішний запит
- `data` (ProductEntity) - дані продукта (якщо success = true)
- `error` (string) - код помилки (якщо success = false)
- `statusCode` (number) - HTTP статус код (якщо success = false)
- `message` (string) - повідомлення про помилку (якщо success = false)

### ProductEntity
- `id` (number) - унікальний ідентифікатор продукта
- `title` (string) - назва продукта (локалізована відповідно до Accept-Language)
- `description` (string) - опис продукта (локалізований відповідно до Accept-Language)
- `price` (number) - ціна продукта (decimal, точність до 2 знаків після коми)
- `categoryId` (number) - ідентифікатор категорії
- `images` (ProductImageEntity[]) - масив зображень продукта (відфільтровані видалені, відсортовані за order)
- `deleted` (boolean) - чи видалений продукт (soft delete)
- `createdAt` (Date/string) - дата створення
- `updatedAt` (Date/string) - дата останнього оновлення
- `isFavorite` (boolean) - чи є продукт у обраному користувача (тільки якщо передано токен авторизації)

### ProductImageEntity
- `id` (number) - унікальний ідентифікатор зображення
- `imgUrl` (string) - URL або шлях до файлу зображення
- `alt` (string | null) - альтернативний текст для доступності
- `productId` (number) - ідентифікатор продукта
- `order` (number) - порядок відображення (0 = головне зображення)
- `deleted` (boolean) - чи видалене зображення (soft delete)
- `createdAt` (Date/string) - дата створення
- `updatedAt` (Date/string) - дата останнього оновлення

## Особливості

1. **Локалізація**: Поля `title` та `description` автоматично локалізуються відповідно до заголовка `Accept-Language`:
   - `Accept-Language: uk` або `Accept-Language: ua` → українська мова
   - Інші значення → англійська мова (за замовчуванням)

2. **Зображення**: 
   - Видалені зображення (`deleted: true`) автоматично фільтруються
   - Зображення відсортовані за полем `order` (від меншого до більшого)
   - Перше зображення (`order: 0`) зазвичай є головним

3. **Обране (isFavorite)**:
   - Поле `isFavorite` додається тільки якщо передано валідний токен авторизації
   - Якщо токен не передано або невалідний, поле все одно буде присутнє зі значенням `false`

4. **Кешування**: 
   - Продукти кешуються в Redis з TTL 1 година
   - Ключ кешу: `product:{id}:{locale}`

## Приклад для англійської мови

```http
GET /api/products/1
Accept-Language: en
```

```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Product Name in English",
    "description": "Product description in English. Detailed information about the product.",
    "price": 1299.99,
    "categoryId": 5,
    "images": [
      {
        "id": 1,
        "imgUrl": "https://example.com/images/product-1-main.jpg",
        "alt": "Main product image",
        "productId": 1,
        "order": 0,
        "deleted": false,
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "deleted": false,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-20T14:45:00.000Z",
    "isFavorite": false
  }
}
```
