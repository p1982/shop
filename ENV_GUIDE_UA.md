# Структура файлів середовища

## Кореневий рівень (.env)

```
shop/
├── .env                    # Глобальні змінні середовища
├── .env.local             # Локальні перевизначення (ігнорується git)
├── .env.example           # Шаблон змінних середовища
```

## Рівень додатку

```
shop/
├── backend/
│   ├── .env               # Змінні специфічні для backend
│   ├── .env.local         # Локальні перевизначення backend
│   └── .env.example       # Шаблон середовища backend
├── frontend/
│   ├── .env.local         # Змінні специфічні для frontend
│   ├── .env.development   # Середовище розробки
│   ├── .env.production    # Продуктивне середовище
│   └── .env.example       # Шаблон середовища frontend
```

## Пріоритет файлів середовища (Next.js)

1. `.env.local` (завжди завантажується, крім тестів)
2. `.env.development` / `.env.production` (залежно від NODE_ENV)
3. `.env`

## Пріоритет файлів середовища (NestJS)

1. `.env.local`
2. `.env.development` / `.env.production`
3. `.env`

## Рекомендована структура

### Кореневий .env.example

```bash
# Додаток
NODE_ENV=development
APP_NAME=Shop Project
APP_VERSION=1.0.0

# База даних
DATABASE_URL=postgresql://localhost:5432/shop_dev

# Зовнішні API
EXTERNAL_API_BASE_URL=https://api.example.com
EXTERNAL_API_KEY=your-api-key-here

# Моніторинг
SENTRY_DSN=your-sentry-dsn-here
LOG_LEVEL=debug
```

### Backend .env.example

```bash
# Специфічні для backend
PORT=3001
API_PREFIX=api/v1

# База даних
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=shop_user
DB_PASSWORD=shop_password
DB_DATABASE=shop_dev

# JWT
JWT_SECRET=your-jwt-secret-here
JWT_EXPIRES_IN=7d

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### Frontend .env.example

```bash
# Специфічні для frontend
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_APP_NAME=Shop Project
NEXT_PUBLIC_APP_VERSION=1.0.0

# Аналітика
NEXT_PUBLIC_GA_ID=your-google-analytics-id
NEXT_PUBLIC_SENTRY_DSN=your-sentry-dsn

# Зовнішні сервіси
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
NEXT_PUBLIC_MAPBOX_TOKEN=your-mapbox-token
```

## Примітки безпеки

1. **Ніколи не комітьте .env файли** - Додайте до .gitignore
2. **Завжди комітьте .env.example** - Шаблон для інших розробників
3. **Використовуйте різні префікси**:
   - `NEXT_PUBLIC_` для клієнтських змінних (Next.js)
   - Без префіксу для серверних змінних
4. **Валідуйте змінні середовища** при запуску додатку
5. **Використовуйте файли середовища** для різних розгортань

## Використання в коді

### Next.js (Frontend)

```typescript
// Клієнтська сторона (має мати префікс NEXT_PUBLIC_)
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

// Серверна сторона
const jwtSecret = process.env.JWT_SECRET;
```

### NestJS (Backend)

```typescript
// В сервісі або контролері
@Injectable()
export class ConfigService {
  private readonly apiUrl = process.env.API_URL;
  private readonly jwtSecret = process.env.JWT_SECRET;
}
```

## Розгортання

### Розробка

- Використовуйте `.env.local` для локальних перевизначень
- Копіюйте `.env.example` в `.env` і заповніть значення

### Продуктивне середовище

- Встановіть змінні середовища в платформі розгортання
- Використовуйте управління середовищем платформи
- Ніколи не використовуйте .env файли в продуктивних контейнерах
