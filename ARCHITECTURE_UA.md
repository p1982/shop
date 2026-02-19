# Архітектура веб-додатку

(https://res.cloudinary.com/dmitpknar/image/upload/v1760808996/Screenshot_2025-10-18_at_20.34.53_hgccct.png)

## 🏗️ Огляд

Цей документ описує архітектуру проекту Shop - сучасного веб-додатку інтернет-магазину, побудованого з використанням Nx monorepo архітектури.

## 📊 Архітектура високого рівня

```
┌─────────────────────────────────────────────────────────────────┐
│                        Клієнтський шар                         │
├─────────────────────────────────────────────────────────────────┤
│  Frontend (Next.js)                                             │
│  - React 19                                                     │
│  - TypeScript                                                   │
│  - Material-UI                                                  │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API Gateway шар                            │
├─────────────────────────────────────────────────────────────────┤
│  Load Balancer / Reverse Proxy                                  │
│  - Nginx / Cloudflare                                           │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Шар додатку                                 │
├─────────────────────────────────────────────────────────────────┤
│  Backend Services (NestJS)                                      │
│  ├── User Auth Service                                          │
│  ├── Product Service                                            │
│  ├── Category Service                                           │
│  └── Favorite Service                                           │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Шар даних                                 │
├─────────────────────────────────────────────────────────────────┤
│  Бази даних                                                      │
│  └──  PostgreSQL (Primary)                                      │
└─────────────────────────────────────────────────────────────────┘
```

## 🎯 Принципи архітектури

### 1. **Monorepo структура**

- **Єдиний репозиторій**: Всі проекти керуються в одному репозиторії
- **Спільні залежності**: Спільні пакети та конфігурації
- **Узгоджені інструменти**: Уніфікований лінтінг, тестування та збірка
- **Залежності між проектами**: Легке спільне використання коду та типів

## 🏢 Структура проекту

### Frontend архітектура

```
frontend/
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── globals.css        # Глобальні стилі
│   │   ├── layout.tsx         # Основний layout
│   │   ├── page.tsx           # Головна сторінка
│   │   └── page.module.css
│   ├── components/            # Перевикористовувані компоненти
│   │   ├── ui/                # Базові UI компоненти
│   │   ├── forms/             # Компоненти форм
│   │   ├── layout/            # Компоненти layout
│   │   └── features/          # Компоненти специфічні для функцій
│   ├── lib/                   # Утилітарні функції
│   │   ├── auth.ts            # Утиліти аутентифікації
│   │   ├── api.ts             # API клієнт
│   │   ├── utils.ts           # Загальні утиліти
│   │   └── validations.ts     # Валідації форм
│   ├── hooks/                 # Кастомні React хуки
│   │   └──  useAuth.ts         # Хук аутентифікації
│   └── store/                 # Управління станом
│       ├── authStore.ts       # Стан аутентифікації
│       ├── productStore.ts    # Стан продуктів
│       └── categoryStore.ts   # Стан категорій
```

### Backend архітектура

```
backend/
├── src/
│   ├── app/                   # Шар додатку
│   │   ├── modules/           # Модулі функцій
│   │   │   ├── auth/          # Модуль аутентифікації
│   │   │   ├── products/      # Модуль продуктів
│   │   │   ├── categories/    # Модуль категорій
│   │   ├── servuces/          # Сервіси функцій
│   │   │   ├── auth/          # Сервіс аутентифікації
│   │   │   ├── products/      # Сервіс продуктів
│   │   │   ├── categories/    # Сервіс категорій
│   │   ├── common/            # Спільні утиліти
│   │   │   └── middleware/    # Кастомний middleware
│   │   ├── config/            # Конфігурація
│   │   │   ├── database.config.ts
│   │   │   └── app.config.ts
│   │   ├── database/          # Шар бази даних
│   │   │   ├── entities/      # TypeORM сущності
│   │   │   ├── migrations/    # Міграції бази даних
│   │   │   └── seeds/         # Насіння бази даних
│   │   └── main.ts            # Точка входу додатку
│   ├── test/                  # Файли тестів
│   └── assets/                # Статичні ресурси
└── docs/                      # API документація
```

### UI Library архітектура

```
ui/
├── src/
│   ├── components/            # Перевикористовувані компоненти
│   │   ├── atoms/            # Базові будівельні блоки
│   │   │   ├── Button/        # Компонент кнопки
│   │   │   ├── Input/         # Компонент вводу
│   │   │   └── Typography/    # Компоненти тексту
│   │   ├── molecules/        # Композитні компоненти
│   │   │   ├── SearchBox/     # Поле пошуку з кнопкою
│   │   │   ├── ProductCard/   # Картка відображення продукту
│   │   │   └── UserMenu/      # Випадаюче меню користувача
│   │   ├── organisms/         # Складні компоненти
│   │   │   ├── Header/        # Заголовок сайту
│   │   │   ├── ProductGrid/   # Сітка продуктів
│   │   │   └── CheckoutForm/  # Форма оформлення замовлення
│   │   └── templates/         # Макети сторінок
│   │       ├── AuthLayout/    # Сторінки аутентифікації
│   │       ├── DashboardLayout/ # Сторінки панелі управління
│   │       └── PublicLayout/  # Публічні сторінки
│   ├── hooks/                 # Спільні хуки
│   ├── utils/                 # Утилітарні функції
│   ├── styles/                # Стилі компонентів
│   └── types/                 # Типи компонентів

```

## 🔄 Потік даних

### 1. **Потік аутентифікації користувача**

```
Користувач → Frontend → API Gateway → Auth Service → База даних
  ↓
JWT Token → Frontend Storage → Наступні запити
```

### 2. **Потік пошуку продуктів**

```
Запит користувача → Frontend → API Gateway → Product Service → Elasticsearch
  ↓
Результати → Product Service → База даних (для деталей) → Frontend
```

## 🗄️ Дизайн бази даних

### Основна база даних (PostgreSQL)

(https://res.cloudinary.com/dmitpknar/image/upload/v1760967067/Screenshot_2025-10-20_at_10.58.35_mxy8ki.png)

```sql
-- Таблиця користувачів
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    deleted BOOLEAN,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Таблиця продуктів
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    deleted BOOLEAN,
    price DECIMAL(10,2) NOT NULL,
    category_id UUID REFERENCES categories(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Таблиця категорій
CREATE TABLE categoies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    deleted BOOLEAN
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Таблиця улюблених
CREATE TABLE favorities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    product_id UUID REFERENCES products(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Таблиця зображень
CREATE TABLE images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    imgUrl VARCHAR(255) NOT NULL,
    deleted BOOLEAN
    alt VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

## 🔐 Архітектура безпеки

### 1. **Аутентифікація та авторизація**

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   API Gateway   │    │   Backend       │
│                 │    │                 │    │                 │
│ JWT Token       │───▶│ Валідація токену│───▶│ Авторизація     │
│ Storage         │    │ Обмеження швидкості│    │ на основі ролей│
│ Refresh Logic   │    │ Обробка CORS    │    │ Дозволи         │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### 2. **Захист даних**

- **Шифрування**: Всі чутливі дані зашифровані в спокої
- **HTTPS**: Всі комунікації зашифровані в транзиті
- **Валідація вводу**: Всі входи валідовані та санітизовані
- **Запобігання SQL ін'єкціям**: Тільки параметризовані запити
- **Захист від XSS**: Заголовки Content Security Policy

## 🔧 Робочий процес розробки

### 1. **Локальна розробка**

```bash
# Запуск всіх сервісів
npm run dev

# Запуск конкретного сервісу
npx nx serve frontend
npx nx serve backend

# Запуск тестів
npm run test

# Запуск лінтингу
npm run lint
```

### 2. **CI/CD Pipeline**

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Код       │    │   Збірка    │    │   Тести     │    │   Розгортання│
│   Commit    │───▶│   &         │───▶│   &         │───▶│   в         │
│             │    │   Пакет     │    │   Якість    │    │   Staging   │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
                                                              │
                                                              ▼
                                                   ┌─────────────┐
                                                   │   Ручне     │
                                                   │   Схвалення │
                                                   └─────────────┘
                                                              │
                                                              ▼
                                                   ┌─────────────┐
                                                   │   Розгортання│
                                                   │   в         │
                                                   │   Production│
                                                   └─────────────┘
```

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

## 📞 Підтримка

Для питань та підтримки створюйте Issues в репозиторії проекту.

---

## 📚 Додаткові ресурси

- [Nx Документація](https://nx.dev/)
- [Next.js Документація](https://nextjs.org/docs)
- [NestJS Документація](https://docs.nestjs.com/)
- [TypeScript Посібник](https://www.typescriptlang.org/docs/)

---

_Цей документ архітектури є живою документацією і повинен оновлюватися з розвитком системи._
