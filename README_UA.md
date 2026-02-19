# Shop Project

Проект інтернет-магазину, побудований на базі Nx monorepo з використанням сучасних технологій.

## 📦 Встановлення та Швидкий Старт

### Вимоги до системи

- **Node.js**: 22+ (перевірте `.nvmrc` для точної версії)
- **npm**: 10.0.0+
- **PostgreSQL**: 18+
- **RabbitMQ**: Для комунікації між мікросервісами

### Крок 1: Встановлення залежностей

```bash
# Клонуйте репозиторій
git clone <repository-url>
cd shop

# Встановіть всі залежності
npm install
```

### Крок 2: Налаштування RabbitMQ

У вас є два варіанти для запуску RabbitMQ:

**Варіант 1: Docker (Рекомендовано для розробки)**

```bash
# Запустіть RabbitMQ використовуючи Docker Compose
docker-compose up rabbitmq -d

# Або запустіть всі сервіси разом з RabbitMQ
docker-compose up
```

RabbitMQ буде доступний на:

- **AMQP Порт**: `localhost:5672`
- **Management UI**: http://localhost:15672 (guest/guest)

**Варіант 2: Локальне встановлення**

**macOS (використовуючи Homebrew):**

```bash
brew install rabbitmq
brew services start rabbitmq
```

**Linux (Ubuntu/Debian):**

```bash
sudo apt-get update
sudo apt-get install -y rabbitmq-server
sudo systemctl start rabbitmq-server
sudo systemctl enable rabbitmq-server
sudo rabbitmq-plugins enable rabbitmq_management
```

**Windows:**

1. Завантажте інсталятор з https://www.rabbitmq.com/download.html
2. Запустіть інсталятор
3. Запустіть сервіс RabbitMQ з Windows Services

### Крок 3: Налаштування змінних середовища

```bash
# Копіювання шаблонів середовища для всіх сервісів
cp api-gateway/.env.example api-gateway/.env
cp user-auth-service/.env.example user-auth-service/.env
cp catalog-service/.env.example catalog-service/.env
cp frontend/env.example frontend/.env.local

# Відредагуйте файли з вашими реальними значеннями
```

#### API Gateway (.env)

```bash
PORT=4200
CORS_ORIGIN=http://localhost:3000,http://localhost:4200
RABBITMQ_URL=amqp://guest:guest@localhost:5672
JWT_SECRET=your-super-secret-jwt-key
```

#### User Auth Service (.env)

```bash
PORT=4201
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_NAME=shop_auth
RABBITMQ_URL=amqp://guest:guest@localhost:5672
JWT_SECRET=your-super-secret-jwt-key
BCRYPT_ROUNDS=10
REDIS_HOST=localhost
REDIS_PORT=6379
```

#### Catalog Service (.env)

```bash
PORT=4203
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_NAME=shop_catalog
RABBITMQ_URL=amqp://guest:guest@localhost:5672
REDIS_HOST=localhost
REDIS_PORT=6379
UPLOAD_PATH=./uploads
DEFAULT_PAGE_SIZE=20
```

### Крок 4: Запуск проекту

#### Варіант 1: Запустити все разом

```bash
# Запустіть всі мікросервіси в одному терміналі
npm run dev:microservices

# Запустіть frontend в іншому терміналі
npm run dev:frontend
```

#### Варіант 2: Запустити сервіси окремо

```bash
# Термінал 1: API Gateway
npm run dev:gateway      # Порт 4200

# Термінал 2: User Auth Service
npm run dev:auth         # Порт 4201

# Термінал 3: Catalog Service
npm run dev:catalog      # Порт 4203

# Термінал 4: Frontend
npm run dev:frontend     # Порт 3000
```

### URL сервісів

Після запуску всіх сервісів, ви можете отримати доступ до:

- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost:4200
- **RabbitMQ Management UI**: http://localhost:15672 (guest/guest)

### Швидкий довідник команд

```bash
# Встановлення залежностей
npm install

# Запуск всіх сервісів в режимі розробки
npm run dev

# Запуск тільки frontend
npm run dev:frontend

# Запуск тільки мікросервісів
npm run dev:microservices

# Збірка проекту
npm run build

# Запуск тестів
npm run test

# Запуск лінтування
npm run lint

# Очищення артефактів збірки
npm run clean
```

Для більш детальних команд, дивіться розділ [Команди розробки](#-команди-розробки) нижче.

## 🏗️ Архітектура

### Мікросервісна архітектура

Проект використовує мікросервісну архітектуру з наступними сервісами:

- **API Gateway** (Порт 4200) - Головна точка входу, маршрутизує запити до мікросервісів
- **User Auth Service** (Порт 4201) - Обробляє аутентифікацію та авторизацію користувачів
- **Catalog Service** (Порт 4203) - Управляє продуктами та категоріями

### Комунікація між сервісами

- **Транспорт**: RabbitMQ для комунікації між сервісами
- **Message Patterns**: Кожен сервіс використовує специфічні message patterns для запитів
- **API Gateway**: Маршрутизує HTTP запити до відповідних мікросервісів
- **Черги**:
  - `user_auth_queue` - Черга сервісу аутентифікації користувачів
  - `catalog_queue` - Черга сервісу каталогу

### Діаграма архітектури

(https://res.cloudinary.com/dmitpknar/image/upload/v1760808996/Screenshot_2025-10-18_at_20.34.53_hgccct.png)

## 🚀 Технології

### Frontend

- **Next.js 16.0.4** - React фреймворк з App Router
- **React 19.2.0** - UI бібліотека
- **TypeScript 5.9.3** - Типізація
- **Material-UI 7.3.5** - Компоненти UI
- **Styled Components 6.1.19** - CSS-in-JS
- **Emotion** - CSS-in-JS бібліотека

### Backend

- **NestJS 11.1.9** - Node.js фреймворк
- **TypeScript 5.9.3** - Типізація
- **Express** - HTTP сервер
- **RxJS 7.8.2** - Реактивне програмування

### UI Library

- **Vite 7.2.4** - Швидкий білдер
- **React** - Компоненти
- **TypeScript** - Типізація

### База данних

- **PostgreSQL 18** - SQL database
  database schema

(https://res.cloudinary.com/dmitpknar/image/upload/v1760815291/Screenshot_2025-10-18_at_22.21.07_ci5vpi.png)

### Інструменти розробки

- **Nx 22.1.1** - Monorepo менеджер
- **Jest 30.2.0** - Тестування
- **ESLint 9.39.1** - Лінтер
- **Prettier 3.6.2** - Форматування коду
- **Husky 9.1.7** - Git hooks
- **Commitlint** - Перевірка commit повідомлень
- **Lint-staged** - Pre-commit перевірки

### Інтернаціоналізація (i18n)

- **next-intl** - Бібліотека інтернаціоналізації для Next.js
- **Підтримувані мови**: Англійська (en), Українська (uk)
- **Структура URL**: `/en/...` та `/uk/...`
- **Автоматичне визначення локалі** через middleware

## 🌍 Інтернаціоналізація (i18n)

Проект використовує `next-intl` для підтримки інтернаціоналізації. Навіть якщо зараз використовується тільки одна мова, інфраструктура налаштована для легкого додавання нових мов у майбутньому.

### Підтримувані мови

- **Англійська (en)** - Мова за замовчуванням
- **Українська (uk)** - Повна підтримка перекладів

### Структура URL

Всі сторінки знаходяться під сегментом `[locale]`:

- `/` → Перенаправляє на `/en` (мова за замовчуванням)
- `/en` → Англійська версія
- `/uk` → Українська версія
- `/en/signin` → Сторінка входу англійською
- `/uk/signin` → Сторінка входу українською

### Додавання перекладів

1. **Додайте ключі перекладів** до `frontend/messages/[locale].json`:

```json
{
  "common": {
    "newKey": "Нове значення"
  }
}
```

2. **Використовуйте переклади в компонентах**:

```tsx
import { useTranslations } from 'next-intl';

const t = useTranslations('common');
return <h1>{t('newKey')}</h1>;
```

3. **Використовуйте навігацію з підтримкою i18n**:

```tsx
import { Link } from '@/i18n/routing';

<Link href="/signin">Увійти</Link>;
```

### Додавання нової мови

1. Додайте локаль до `frontend/src/i18n/routing.ts`:

```typescript
locales: ['en', 'uk', 'de'], // Додайте 'de' для німецької
```

2. Створіть `frontend/messages/de.json` з перекладами
3. Middleware автоматично обробить нову мову!

### Перемикач мови

Компонент `LanguageSwitcher` доступний для перемикання між мовами:

```tsx
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher';

<LanguageSwitcher />;
```

Для детальної документації i18n, дивіться `frontend/I18N_SETUP.md`.

## 📁 Структура проекту

```
shop/
├── api-gateway/            # API Gateway (Порт 4200)
│   ├── src/
│   │   ├── app/            # Модулі Gateway
│   │   │   ├── app.controller.ts
│   │   │   ├── health.service.ts
│   │   │   ├── app.module.ts
│   │   │   ├── resilient-microservice-client.service.ts
│   │   │   └── microservice-client.service.ts
│   │   └── main.ts         # Точка входу
│   ├── project.json        # Конфігурація Nx проекту
│   └── webpack.config.js   # Конфігурація Webpack
│
├── user-auth-service/       # User Auth Microservice (Порт 4201)
│   ├── src/
│   │   ├── app/            # Модулі додатку
│   │   │   ├── app.controller.ts
│   │   │   ├── health.service.ts
│   │   │   └── app.module.ts
│   │   ├── auth/          # Модулі аутентифікації
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── hash.service.ts
│   │   │   └── token.service.ts
│   │   ├── repository/    # Шар доступу до даних
│   │   │   ├── User.entity.ts
│   │   │   └── user.repository.ts
│   │   └── main.ts         # Точка входу
│   ├── project.json        # Конфігурація Nx проекту
│   └── webpack.config.js   # Конфігурація Webpack
│
├── catalog-service/        # Catalog Microservice (Порт 4203)
│   ├── src/
│   │   ├── app/            # Модулі каталогу
│   │   │   ├── app.controller.ts
│   │   │   ├── health.service.ts
│   │   │   └── app.module.ts
│   │   └── main.ts         # Точка входу
│   ├── project.json        # Конфігурація Nx проекту
│   └── webpack.config.js   # Конфігурація Webpack
│
├── frontend/               # Next.js фронтенд
│   ├── src/
│   │   ├── app/           # App Router структура
│   │   │   ├── [locale]/  # Локалізовані сторінки
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx
│   │   │   │   ├── signin/
│   │   │   │   └── signup/
│   │   │   ├── api/       # API routes
│   │   │   └── global.css  # Глобальні стилі
│   │   ├── i18n/          # Конфігурація i18n
│   │   │   ├── routing.ts
│   │   │   └── request.ts
│   │   ├── components/   # React компоненти
│   │   └── middleware.ts # Next.js middleware для визначення локалі
│   ├── messages/          # Файли перекладів
│   │   ├── en.json        # Англійські переклади
│   │   └── uk.json        # Українські переклади
│   ├── public/            # Публічні файли
│   ├── specs/             # Тести
│   ├── .env.local         # Змінні середовища frontend
│   ├── env.example        # Шаблон змінних frontend
│   ├── jest.config.ts     # Конфігурація Jest
│   ├── eslint.config.mjs  # Конфігурація ESLint
│   ├── next.config.js     # Конфігурація Next.js
│   └── project.json       # Конфігурація Nx проекту
│
├── ui/                    # Спільна UI бібліотека
│   ├── src/
│   │   ├── lib/          # Компоненти
│   │   │   └── ui.tsx
│   │   └── index.ts      # Експорт
│   ├── jest.config.ts     # Конфігурація Jest
│   ├── eslint.config.mjs  # Конфігурація ESLint
│   ├── vite.config.ts    # Конфігурація Vite
│   └── project.json       # Конфігурація Nx проекту
│
├── api-gateway-e2e/      # E2E тести API Gateway
│   ├── src/
│   │   ├── api-gateway/  # Тести API Gateway
│   │   └── support/      # Підтримка тестів
│   ├── jest.config.ts     # Конфігурація Jest
│   └── project.json       # Конфігурація Nx проекту
│
├── user-auth-service-e2e/ # E2E тести User Auth Service
│   ├── src/
│   │   ├── user-auth-service/  # Тести User Auth Service
│   │   └── support/      # Підтримка тестів
│   ├── jest.config.ts     # Конфігурація Jest
│   └── project.json       # Конфігурація Nx проекту
│
├── catalog-service-e2e/   # E2E тести Catalog Service
│   ├── src/
│   │   ├── catalog-service/  # Тести Catalog Service
│   │   └── support/      # Підтримка тестів
│   ├── jest.config.ts     # Конфігурація Jest
│   └── project.json       # Конфігурація Nx проекту
│
├── dist/                  # Збірка проекту
│   ├── api-gateway/      # Збірка API Gateway
│   ├── user-auth-service/ # Збірка User Auth Service
│   ├── catalog-service/  # Збірка Catalog Service
│   └── ui/               # Збірка UI бібліотеки
│
├── .husky/               # Git hooks
│   ├── pre-commit        # Pre-commit hook
│   └── commit-msg        # Commit message hook
│
├── shared/               # Спільна бібліотека з типами та утилітами
│   ├── src/
│   │   ├── index.ts      # Головний файл експорту
│   │   ├── lib/
│   │   │   ├── types/    # Визначення типів
│   │   │   ├── logging.middleware.ts  # HTTP middleware для логування
│   │   │   └── global-exception.filter.ts  # Глобальний фільтр винятків
│   │   └── database/     # Утиліти підключення до БД
│   └── README.md         # Документація типів
│
├── nx.json               # Конфігурація Nx
├── package.json          # Залежності та скрипти
├── jest.config.ts        # Глобальна конфігурація Jest
├── jest.preset.js        # Jest preset
├── eslint.config.mjs     # Глобальна конфігурація ESLint
├── .prettierrc           # Конфігурація Prettier
├── .prettierignore       # Ігнорування файлів для Prettier
├── commitlint.config.cjs # Конфігурація Commitlint
├── tsconfig.base.json    # Базова конфігурація TypeScript
├── .nvmrc                # Версія Node.js для nvm
├── .env                  # Глобальні змінні середовища
├── env.example           # Шаблон глобальних змінних
├── .env.example          # Альтернативний шаблон
├── .gitignore            # Ігнорування файлів Git
└── README.md             # Документація проекту
```

## 📋 Конвенції коду

### Назви файлів

- **Компоненти**: `PascalCase.tsx` (наприклад: `UserProfile.tsx`)
- **Сторінки**: `page.tsx`, `layout.tsx`
- **Утиліти**: `camelCase.ts` (наприклад: `formatDate.ts`)
- **Константи**: `UPPER_SNAKE_CASE.ts` (наприклад: `API_ENDPOINTS.ts`)
- **Тести**: `*.spec.ts` або `*.test.ts`

### Структура компонентів

```typescript
// 1. Імпорти
import React from 'react';
import { ComponentProps } from './types';

// 2. Типи та інтерфейси
interface Props {
  title: string;
  onClick: () => void;
}

// 3. Компонент
export const Component: React.FC<Props> = ({ title, onClick }) => {
  // 4. Хуки
  const [state, setState] = useState('');

  // 5. Обробники подій
  const handleClick = () => {
    onClick();
  };

  // 6. Рендер
  return (
    <div>
      <h1>{title}</h1>
      <button onClick={handleClick}>Click me</button>
    </div>
  );
};
```

### Git конвенції

- **Commit повідомлення**: Використовуємо [Conventional Commits](https://www.conventionalcommits.org/)
  - `feat:` - нова функціональність
  - `fix:` - виправлення помилки
  - `docs:` - зміни в документації
  - `style:` - форматування коду
  - `refactor:` - рефакторинг
  - `test:` - додавання тестів
  - `chore:` - зміни в конфігурації

**Приклади:**

```
feat: add user authentication
fix: resolve login validation issue
docs: update API documentation
refactor: improve error handling
```

### Назви змінних та функцій

- **Змінні**: `camelCase` (наприклад: `userName`, `isLoading`)
- **Функції**: `camelCase` (наприклад: `getUserData`, `handleSubmit`)
- **Константи**: `UPPER_SNAKE_CASE` (наприклад: `API_BASE_URL`)
- **Типи**: `PascalCase` (наприклад: `UserProfile`, `ApiResponse`)

## 🧪 Тестування

### Конфігурація тестування

- **Покриття коду**: 70% мінімум для всіх метрик
- **Тестовий фреймворк**: Jest 30.0.2
- **Тестове середовище**:
  - `jsdom` для React компонентів
  - `node` для мікросервісів

### Типи тестів

1. **Unit тести** - тестують окремі функції та компоненти
2. **Integration тести** - тестують взаємодію між модулями
3. **E2E тести** - тестують повний користувацький сценарій

### Структура тестів

```typescript
describe('ComponentName', () => {
  beforeEach(() => {
    // Підготовка перед кожним тестом
  });

  afterEach(() => {
    // Очищення після кожного тесту
  });

  it('should render correctly', () => {
    // Тест рендерингу
  });

  it('should handle user interaction', () => {
    // Тест взаємодії
  });
});
```

### Запуск тестів

```bash
# Всі тести
npx nx run-many -t test

# Тести конкретного проекту
npx nx test api-gateway
npx nx test user-auth-service
npx nx test catalog-service
npx nx test frontend
npx nx test ui

# Тести з покриттям
npx nx test --coverage

# E2E тести
npx nx e2e api-gateway-e2e
npx nx e2e user-auth-service-e2e
npx nx e2e catalog-service-e2e
```

## 🛠️ Команди розробки

### Основні команди

```bash
# Встановлення залежностей
npm install

# Запуск в режимі розробки
npm run dev

# Збірка проекту
npm run build

# Лінтінг
npm run lint

# Тестування
npm run test

# Тестування з покриттям
npm run test:coverage

# Форматування коду
npx prettier --write .

# Очищення кешу
npm run clean
```

### Nx команди

```bash
# Запуск конкретного проекту
npx nx serve frontend
npx nx serve api-gateway
npx nx serve user-auth-service
npx nx serve catalog-service

# Збірка конкретного проекту
npx nx build frontend
npx nx build api-gateway
npx nx build user-auth-service
npx nx build catalog-service

# Тестування конкретного проекту
npx nx test frontend
npx nx test api-gateway
npx nx test user-auth-service
npx nx test catalog-service

# Лінтінг конкретного проекту
npx nx lint frontend
npx nx lint api-gateway
npx nx lint user-auth-service
npx nx lint catalog-service

# Генерація компонентів
npx nx g @nx/react:component button --project=ui
npx nx g @nx/nest:service user --project=user-auth-service

# Граф залежностей
npx nx graph
```

## 📝 Спільні типи

Проект включає централізовану папку `shared/` зі спільними визначеннями TypeScript типів та утилітарними функціями, які використовуються в усіх проектах monorepo.

### Використання

```typescript
// Імпорт конкретних типів
import { User, UserEntity, CreateUserDto, LoginDto } from '@shop/shared';

// Імпорт загальних типів
import { ID, BaseEntity, ApiResponse } from '@shop/shared';

// Імпорт middleware та фільтрів
import { LoggingMiddleware, GlobalExceptionFilter } from '@shop/shared';

// Імпорт всіх типів
import * as Types from '@shop/shared';
```

### Категорії типів

- **Загальні типи** (`common.ts`) - Базові утилітарні типи, пагінація, API відповіді
- **Типи сутностей** (`entities.ts`) - Визначення сутностей бази даних
- **DTO типи** (`dtos.ts`) - Типи об'єктів передачі даних з декораторами class-validator
  - `CreateUserDto` - DTO для реєстрації користувача
  - `LoginDto` - DTO для аутентифікації користувача
- **Типи користувачів** (`user.ts`) - Сущність користувача, типи аутентифікації
- **API типи** (`api.ts`) - Конфігурація API, ендпоінти, обробка помилок

### Валідація

Проект використовує **NestJS ValidationPipe** з **class-validator** для валідації запитів:

- DTOs визначені як класи з декораторами валідації
- Автоматична валідація тіл запитів, query параметрів та path параметрів
- Стандартизовані повідомлення про помилки англійською мовою
- Глобальний validation pipe налаштований в API Gateway

### Логування

Проект використовує **LoggingMiddleware** для централізованого логування HTTP запитів/відповідей:

- Автоматично логує всі HTTP запити (method, path, query, params, body)
- Логує статус коди відповідей та час виконання
- Маскує чутливі поля (паролі, токени) в логах
- Інтегровано з GlobalExceptionFilter для логування помилок

Дивіться `shared/README.md` для детальної документації.

## 🔐 Змінні середовища

Проект використовує змінні середовища для конфігурації всіх мікросервісів.

> **Примітка**: Для детальних інструкцій з налаштування та прикладів конфігурацій, дивіться розділ [Встановлення та Швидкий Старт](#-встановлення-та-швидкий-старт) вище.

### Структура файлів

```
shop/
├── api-gateway/
│   ├── .env               # Змінні для API Gateway
│   └── .env.example       # Шаблон для API Gateway
├── user-auth-service/
│   ├── .env               # Змінні для User Auth Service
│   └── .env.example       # Шаблон для User Auth Service
├── catalog-service/
│   ├── .env               # Змінні для Catalog Service
│   └── .env.example       # Шаблон для Catalog Service
└── frontend/
    ├── .env.local         # Змінні специфічні для frontend
    └── env.example        # Шаблон для frontend
```

### Важливі примітки

- **Ніколи не комітьте .env файли** - Вони містять чутливу інформацію
- **Завжди комітьте .env.example файли** - Шаблони для інших розробників
- **Використовуйте префікс NEXT*PUBLIC*** для клієнтських змінних в Next.js
- **Валідуйте змінні середовища** при запуску додатку
- **Кожен сервіс має свій .env файл** для незалежної конфігурації

## 🔧 Конфігурація

### ESLint

- Використовуємо flat config формат
- Налаштовано для TypeScript, React та Next.js
- Інтегровано з Prettier

### Prettier

- Одинарні лапки
- Крапка з комою
- Trailing comma
- Ширина рядка: 80 символів
- Табуляція: 2 пробіли

### Husky

- **pre-commit**: Запускає lint-staged
- **commit-msg**: Перевіряє commit повідомлення

### Lint-staged

- Форматує код через Prettier
- Виправляє ESLint помилки
- Працює тільки зі зміненими файлами

### .gitignore

- Ігнорує `.env` файли (чутлива інформація)
- Включає `.env.example` файли (шаблони)
- Стандартні правила для Node.js, TypeScript, Next.js
- Кеш та тимчасові файли

### .nvmrc

- Вказує версію Node.js для nvm
- Забезпечує консистентність середовища розробки
- Версія: 22

### Змінні середовища

- **Глобальні**: `.env` в корені проекту
- **API Gateway**: `api-gateway/.env` для конфігурації API Gateway
- **User Auth Service**: `user-auth-service/.env` для конфігурації сервісу аутентифікації
- **Catalog Service**: `catalog-service/.env` для конфігурації сервісу каталогу
- **Frontend**: `frontend/.env.local` для клієнтських змінних
- **Шаблони**: `env.example` файли для всіх проектів
- **Безпека**: `.env` файли ігноруються Git, шаблони комітяться

## 📦 Залежності

### Production залежності

- React екосистема (React, Next.js, Material-UI)
- NestJS екосистема (NestJS, Express, RxJS)
- Утиліти (Axios, Styled Components)

### Development залежності

- Nx та плагіни
- Тестування (Jest, Testing Library)
- Лінтінг та форматування (ESLint, Prettier)
- Git hooks (Husky, Commitlint, Lint-staged)

## 🚀 Production розгортання

### Production збірка

```bash
# Збірка всіх проектів
npm run build

# Збірка конкретного проекту
npx nx build frontend
npx nx build api-gateway
npx nx build user-auth-service
npx nx build catalog-service

# Запуск тестів перед розгортанням
npm run test

# Запуск лінтування
npm run lint
```

### Важливі моменти для production

- Налаштуйте змінні середовища production на вашій платформі хостингу
- Налаштуйте підключення до production бази даних
- Налаштуйте RabbitMQ кластер для високої доступності
- Налаштуйте reverse proxy (nginx) для API Gateway
- Налаштуйте SSL/TLS сертифікати
- Налаштуйте CORS для production доменів
- Налаштуйте моніторинг та логування
- Налаштуйте стратегії резервного копіювання для баз даних

## 🚀 CI/CD Pipeline

Проект використовує GitLab CI/CD з модульним підходом. Дивіться `CI_CD_GUIDE.md` для детальної документації.

### Структура Pipeline

```
stages: [install, lint, test, build, e2e, security, quality, deploy]
```

### Конфігурації для конкретних проектів

- **Корінь**: `.gitlab-ci.yml` - Головна конфігурація pipeline
- **API Gateway**: `api-gateway/.gitlab-ci.yml` - Jobs специфічні для API Gateway
- **User Auth Service**: `user-auth-service/.gitlab-ci.yml` - Jobs специфічні для User Auth Service
- **Catalog Service**: `catalog-service/.gitlab-ci.yml` - Jobs специфічні для Catalog Service
- **Frontend**: `frontend/.gitlab-ci.yml` - Jobs специфічні для frontend
- **UI**: `ui/.gitlab-ci.yml` - Jobs специфічні для UI бібліотеки
- **E2E**: `api-gateway-e2e/.gitlab-ci.yml`, `user-auth-service-e2e/.gitlab-ci.yml`, `catalog-service-e2e/.gitlab-ci.yml` - Jobs специфічні для E2E тестів

### Ключові особливості

- **Селективне виконання**: Запускає тільки jobs для змінених проектів
- **Паралельна обробка**: Jobs виконуються паралельно коли можливо
- **Кешування**: NPM та Nx кеш для швидших збірок
- **Звіти покриття**: Автоматичний збір звітів покриття
- **Сканування безпеки**: Автоматичні перевірки безпеки
- **Ручні розгортання**: Контрольований процес розгортання

### Тригери Pipeline

- **Merge Requests**: Запускає тільки affected проекти
- **Main Branch**: Запускає повний pipeline
- **Ручний**: Jobs розгортання потребують ручного запуску

## 📝 Додаткова інформація

- **Версія Node.js**: 22+
- **Версія npm**: 10.0.0+
- **Підтримувані браузери**: Chrome, Firefox, Safari, Edge (останні 2 версії)
- **Ліцензія**: MIT

## 🤝 Внесок у проект

1. Створіть feature branch
2. Внесіть зміни
3. Додайте тести
4. Переконайтеся, що всі тести проходять
5. Створіть Pull Request

Для питань та підтримки створюйте Issues в репозиторії проекту.
