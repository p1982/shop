# Shop Project

A monolithic e-commerce project built on Nx monorepo using modern technologies.

## 📦 Installation & Quick Start

### Prerequisites

- **Node.js**: 22+ (check `.nvmrc` for exact version)
- **npm**: 10.0.0+
- **PostgreSQL**: 18+
- **RabbitMQ**: For microservices communication

### Step 1: Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd shop

# Install all dependencies
npm install
```

### Step 2: Set Up RabbitMQ

You have two options for running RabbitMQ:

**Option 1: Docker (Recommended for Development)**

```bash
# Start RabbitMQ using Docker Compose
docker-compose up rabbitmq -d

# Or start all services including RabbitMQ
docker-compose up
```

RabbitMQ will be available at:

- **AMQP Port**: `localhost:5672`
- **Management UI**: http://localhost:15672 (guest/guest)

**Option 2: Local Installation**

**macOS (using Homebrew):**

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

1. Download installer from https://www.rabbitmq.com/download.html
2. Run the installer
3. Start RabbitMQ service from Windows Services

### Step 3: Set Up Environment Variables

```bash
# Copy environment templates for all services
cp api-gateway/.env.example api-gateway/.env
cp user-auth-service/.env.example user-auth-service/.env
cp catalog-service/.env.example catalog-service/.env
cp frontend/env.example frontend/.env.local

# Edit the files with your actual values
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

### Step 4: Run the Project

#### Option 1: Run Everything Together

```bash
# Start all microservices in one terminal
npm run dev:microservices

# Start frontend in another terminal
npm run dev:frontend
```

#### Option 2: Run Services Individually

```bash
# Terminal 1: API Gateway
npm run dev:gateway      # Port 4200

# Terminal 2: User Auth Service
npm run dev:auth         # Port 4201

# Terminal 3: Catalog Service
npm run dev:catalog      # Port 4203

# Terminal 4: Frontend
npm run dev:frontend     # Port 3000
```

### Service URLs

After starting all services, you can access:

- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost:4200
- **RabbitMQ Management UI**: http://localhost:15672 (guest/guest)

### Quick Commands Reference

```bash
# Install dependencies
npm install

# Run all services in development mode
npm run dev

# Run only frontend
npm run dev:frontend

# Run only microservices
npm run dev:microservices

# Build project
npm run build

# Run tests
npm run test

# Run linting
npm run lint

# Clean build artifacts
npm run clean
```

For more detailed commands, see [Development Commands](#-development-commands) section below.

## 🏗️ Architecture

### Microservices Architecture

The project uses a microservices architecture with the following services:

- **API Gateway** (Port 4200) - Main entry point, routes requests to microservices
- **User Auth Service** (Port 4201) - Handles user authentication and authorization
- **Catalog Service** (Port 4203) - Manages products and categories

### Service Communication

- **Transport**: RabbitMQ for inter-service communication
- **Message Patterns**: Each service uses specific message patterns for requests
- **API Gateway**: Routes HTTP requests to appropriate microservices
- **Queues**:
  - `user_auth_queue` - User authentication service queue
  - `catalog_queue` - Catalog service queue

### Architecture Diagram

(https://res.cloudinary.com/dmitpknar/image/upload/v1760808996/Screenshot_2025-10-18_at_20.34.53_hgccct.png)

## 🚀 Technologies

### Frontend

- **Next.js 16.0.4** - React framework with App Router
- **React 19.2.0** - UI library
- **TypeScript 5.9.3** - Type safety
- **Material-UI 7.3.5** - UI components
- **Styled Components 6.1.19** - CSS-in-JS
- **Emotion** - CSS-in-JS library

### Backend

- **NestJS 11.1.9** - Node.js framework
- **TypeScript 5.9.3** - Type safety
- **Express** - HTTP server
- **RxJS 7.8.2** - Reactive programming

### UI Library

- **Vite 7.2.4** - Fast build tool
- **React** - Components
- **TypeScript** - Type safety

### Database

- **PostgreSQL 18** - SQL database
  database schema

(https://res.cloudinary.com/dmitpknar/image/upload/v1760815291/Screenshot_2025-10-18_at_22.21.07_ci5vpi.png)

### Development Tools

- **Nx 22.1.1** - Monorepo manager
- **Jest 30.2.0** - Testing framework
- **ESLint 9.39.1** - Linter
- **Prettier 3.6.2** - Code formatting
- **Husky 9.1.7** - Git hooks
- **Commitlint** - Commit message validation
- **Lint-staged** - Pre-commit checks

### Internationalization (i18n)

- **next-intl** - Internationalization library for Next.js
- **Supported languages**: English (en), Ukrainian (uk)
- **URL structure**: `/en/...` and `/uk/...`
- **Automatic locale detection** via middleware

## 🌍 Internationalization (i18n)

The project uses `next-intl` for internationalization support. Even if you're currently using only one language, the infrastructure is set up to easily add more languages in the future.

### Supported Languages

- **English (en)** - Default language
- **Ukrainian (uk)** - Full translation support

### URL Structure

All pages are under the `[locale]` segment:

- `/` → Redirects to `/en` (default locale)
- `/en` → English version
- `/uk` → Ukrainian version
- `/en/signin` → Sign in page in English
- `/uk/signin` → Sign in page in Ukrainian

### Adding Translations

1. **Add translation keys** to `frontend/messages/[locale].json`:

```json
{
  "common": {
    "newKey": "New Value"
  }
}
```

2. **Use translations in components**:

```tsx
import { useTranslations } from 'next-intl';

const t = useTranslations('common');
return <h1>{t('newKey')}</h1>;
```

3. **Use i18n-aware navigation**:

```tsx
import { Link } from '@/i18n/routing';

<Link href="/signin">Sign In</Link>;
```

### Adding a New Language

1. Add the locale to `frontend/src/i18n/routing.ts`:

```typescript
locales: ['en', 'uk', 'de'], // Add 'de' for German
```

2. Create `frontend/messages/de.json` with translations
3. The middleware will automatically handle the new locale!

### Language Switcher

A `LanguageSwitcher` component is available for switching between languages:

```tsx
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher';

<LanguageSwitcher />;
```

For detailed i18n documentation, see `frontend/I18N_SETUP.md`.

## 📁 Project Structure

```
shop/
├── api-gateway/            # API Gateway (Port 4200)
│   ├── src/
│   │   ├── app/            # Gateway modules
│   │   │   ├── app.controller.ts
│   │   │   ├── health.service.ts
│   │   │   ├── app.module.ts
│   │   │   ├── resilient-microservice-client.service.ts
│   │   │   └── microservice-client.service.ts
│   │   └── main.ts         # Entry point
│   ├── project.json        # Nx project configuration
│   └── webpack.config.js   # Webpack configuration
│
├── user-auth-service/       # User Auth Microservice (Port 4201)
│   ├── src/
│   │   ├── app/            # App modules
│   │   │   ├── app.controller.ts
│   │   │   ├── health.service.ts
│   │   │   └── app.module.ts
│   │   ├── auth/          # Authentication modules
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── hash.service.ts
│   │   │   └── token.service.ts
│   │   ├── repository/    # Data access layer
│   │   │   ├── User.entity.ts
│   │   │   └── user.repository.ts
│   │   └── main.ts         # Entry point
│   ├── project.json        # Nx project configuration
│   └── webpack.config.js   # Webpack configuration
│
├── catalog-service/        # Catalog Microservice (Port 4203)
│   ├── src/
│   │   ├── app/            # Catalog modules
│   │   │   ├── app.controller.ts
│   │   │   ├── health.service.ts
│   │   │   └── app.module.ts
│   │   └── main.ts         # Entry point
│   ├── project.json        # Nx project configuration
│   └── webpack.config.js   # Webpack configuration
│
├── frontend/               # Next.js frontend
│   ├── src/
│   │   ├── app/           # App Router structure
│   │   │   ├── [locale]/  # Localized pages
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx
│   │   │   │   ├── signin/
│   │   │   │   └── signup/
│   │   │   ├── api/       # API routes
│   │   │   └── global.css  # Global styles
│   │   ├── i18n/          # i18n configuration
│   │   │   ├── routing.ts
│   │   │   └── request.ts
│   │   ├── components/   # React components
│   │   └── middleware.ts # Next.js middleware for locale detection
│   ├── messages/          # Translation files
│   │   ├── en.json        # English translations
│   │   └── uk.json        # Ukrainian translations
│   ├── public/            # Public files
│   ├── specs/             # Tests
│   ├── jest.config.ts     # Jest configuration
│   ├── eslint.config.mjs  # ESLint configuration
│   ├── next.config.js     # Next.js configuration
│   └── project.json       # Nx project configuration
│
├── ui/                    # Shared UI library
│   ├── src/
│   │   ├── lib/          # Components
│   │   │   └── ui.tsx
│   │   └── index.ts      # Export
│   ├── jest.config.ts     # Jest configuration
│   ├── eslint.config.mjs  # ESLint configuration
│   ├── vite.config.ts    # Vite configuration
│   └── project.json       # Nx project configuration
│
├── backend-e2e/          # E2E tests
│   ├── src/
│   │   ├── backend/      # Backend tests
│   │   └── support/      # Test support
│   ├── jest.config.ts     # Jest configuration
│   └── project.json       # Nx project configuration
│
├── dist/                  # Project build
│   ├── backend/          # Backend build
│   └── ui/               # UI library build
│
├── .husky/               # Git hooks
│   ├── pre-commit        # Pre-commit hook
│   └── commit-msg        # Commit message hook
│
├── shared/               # Shared library with types and utilities
│   ├── src/
│   │   ├── index.ts      # Main export file
│   │   ├── lib/
│   │   │   ├── types/    # Type definitions
│   │   │   ├── logging.middleware.ts  # HTTP logging middleware
│   │   │   └── global-exception.filter.ts  # Global exception filter
│   │   └── database/     # Database connection
│   └── README.md         # Types documentation
│
├── nx.json               # Nx configuration
├── package.json          # Dependencies and scripts
├── jest.config.ts        # Global Jest configuration
├── jest.preset.js        # Jest preset
├── eslint.config.mjs     # Global ESLint configuration
├── .prettierrc           # Prettier configuration
├── .prettierignore       # Prettier ignore files
├── commitlint.config.cjs # Commitlint configuration
├── tsconfig.base.json    # Base TypeScript configuration
├── .nvmrc                # Node.js version for nvm
└── README.md             # Project documentation
```

## 📋 Code Conventions

### File Naming

- **Components**: `PascalCase.tsx` (e.g., `UserProfile.tsx`)
- **Pages**: `page.tsx`, `layout.tsx`
- **Utilities**: `camelCase.ts` (e.g., `formatDate.ts`)
- **Constants**: `UPPER_SNAKE_CASE.ts` (e.g., `API_ENDPOINTS.ts`)
- **Tests**: `*.spec.ts` or `*.test.ts`

### Component Structure

```typescript
// 1. Imports
import React from 'react';
import { ComponentProps } from './types';

// 2. Types and interfaces
interface Props {
  title: string;
  onClick: () => void;
}

// 3. Component
export const Component: React.FC<Props> = ({ title, onClick }) => {
  // 4. Hooks
  const [state, setState] = useState('');

  // 5. Event handlers
  const handleClick = () => {
    onClick();
  };

  // 6. Render
  return (
    <div>
      <h1>{title}</h1>
      <button onClick={handleClick}>Click me</button>
    </div>
  );
};
```

### Git Conventions

- **Commit messages**: We use [Conventional Commits](https://www.conventionalcommits.org/)
  - `feat:` - new feature
  - `fix:` - bug fix
  - `docs:` - documentation changes
  - `style:` - code formatting
  - `refactor:` - refactoring
  - `test:` - adding tests
  - `chore:` - configuration changes

**Examples:**

```
feat: add user authentication
fix: resolve login validation issue
docs: update API documentation
refactor: improve error handling
```

### Variable and Function Naming

- **Variables**: `camelCase` (e.g., `userName`, `isLoading`)
- **Functions**: `camelCase` (e.g., `getUserData`, `handleSubmit`)
- **Constants**: `UPPER_SNAKE_CASE` (e.g., `API_BASE_URL`)
- **Types**: `PascalCase` (e.g., `UserProfile`, `ApiResponse`)

## 🧪 Testing

### Testing Configuration

- **Code coverage**: 70% minimum for all metrics
- **Test framework**: Jest 30.0.2
- **Test environment**:
  - `jsdom` for React components
  - `node` for backend code

### Test Types

1. **Unit tests** - test individual functions and components
2. **Integration tests** - test interaction between modules
3. **E2E tests** - test complete user scenarios

### Test Structure

```typescript
describe('ComponentName', () => {
  beforeEach(() => {
    // Setup before each test
  });

  afterEach(() => {
    // Cleanup after each test
  });

  it('should render correctly', () => {
    // Render test
  });

  it('should handle user interaction', () => {
    // Interaction test
  });
});
```

### Running Tests

```bash
# All tests
npx nx run-many -t test

# Specific project tests
npx nx test backend
npx nx test frontend
npx nx test ui

# Tests with coverage
npx nx test --coverage

# E2E tests
npx nx e2e backend-e2e
```

## 🛠️ Development Commands

### Main Commands

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build project
npm run build

# Linting
npm run lint

# Testing
npm run test

# Testing with coverage
npm run test:coverage

# Code formatting
npx prettier --write .

# Clear cache
npm run clean
```

### Nx Commands

```bash
# Run specific project
npx nx serve frontend

# Run microservices
npx nx serve api-gateway
npx nx serve user-auth-service
npx nx serve catalog-service

# Run all microservices together
npm run dev:microservices

# Build specific project
npx nx build frontend

# Build microservices
npm run build:microservices

# Test specific project
npx nx test frontend

# Lint specific project
npx nx lint frontend

# Generate components
npx nx g @nx/react:component button --project=ui
npx nx g @nx/nest:service user --project=user-auth-service

# Generate NestJS resources (module, service, controller)
npx @nestjs/cli generate resource auth

# Generate microservice applications
npx nx generate @nx/nest:application user-auth-service
npx nx generate @nx/nest:application catalog-service
npx nx generate @nx/nest:application api-gateway

# Dependency graph
npx nx graph
```

### Microservices Commands

```bash
# Start all microservices
npm run dev:microservices

# Start individual services
npm run dev:gateway      # API Gateway (Port 4200)
npm run dev:auth         # User Auth Service (Port 4201)
npm run dev:catalog      # Catalog Service (Port 4203)

# Build all microservices
npm run build:microservices
```

## 🔌 API Endpoints

### API Gateway (Port 4200)

All requests go through the API Gateway which routes them to appropriate microservices.

#### Authentication Endpoints

- `POST /api/auth/signin` - User signin
- `POST /api/auth/signup` - User registration
- `GET /api/auth/profile` - Get user profile

#### Catalog Endpoints

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create new product
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create new category

### Service Communication

- **User Auth Service** (Port 4201) - Handles `auth.*` message patterns
- **Catalog Service** (Port 4203) - Handles `catalog.*` message patterns

## 📝 Shared Types

The project includes a centralized `shared/` directory containing shared TypeScript type definitions and utility functions used across all projects in the monorepo.

### Usage

```typescript
// Import specific types
import { User, UserEntity, CreateUserDto, LoginDto } from '@shop/shared';

// Import common types
import { ID, BaseEntity, ApiResponse } from '@shop/shared';

// Import middleware and filters
import { LoggingMiddleware, GlobalExceptionFilter } from '@shop/shared';

// Import all types
import * as Types from '@shop/shared';
```

### Type Categories

- **Common Types** (`common.ts`) - Basic utility types, pagination, API responses
- **Entity Types** (`entities.ts`) - Database entity definitions
- **DTO Types** (`dtos.ts`) - Data Transfer Object types with class-validator decorators
  - `CreateUserDto` - User registration DTO
  - `LoginDto` - User authentication DTO
- **User Types** (`user.ts`) - User entity, authentication types
- **API Types** (`api.ts`) - API configuration, endpoints, error handling

### Validation

The project uses **NestJS ValidationPipe** with **class-validator** for request validation:

- DTOs are defined as classes with validation decorators
- Automatic validation of request bodies, query parameters, and path parameters
- Standardized error messages in English
- Global validation pipe configured in API Gateway

### Logging

The project uses **LoggingMiddleware** for centralized HTTP request/response logging:

- Automatically logs all HTTP requests (method, path, query, params, body)
- Logs response status codes and execution time
- Masks sensitive fields (passwords, tokens) in logs
- Integrated with GlobalExceptionFilter for error logging

See `shared/README.md` for detailed documentation.

## 🔐 Environment Variables

The project uses environment variables for configuration across all microservices.

> **Note**: For detailed setup instructions and example configurations, see the [Installation & Quick Start](#-installation--quick-start) section above.

### File Structure

```
shop/
├── api-gateway/
│   ├── .env               # API Gateway variables
│   └── .env.example       # API Gateway template
├── user-auth-service/
│   ├── .env               # Auth service variables
│   └── .env.example       # Auth service template
├── catalog-service/
│   ├── .env               # Catalog service variables
│   └── .env.example       # Catalog service template
└── frontend/
    ├── .env.local         # Frontend-specific variables
    └── env.example        # Frontend environment template
```

### Important Notes

- **Never commit .env files** - They contain sensitive information
- **Always commit .env.example files** - Templates for other developers
- **Use NEXT*PUBLIC* prefix** for client-side variables in Next.js
- **Validate environment variables** on application startup
- **Each service has its own .env file** for independent configuration

## 🔧 Configuration

### ESLint

- Using flat config format
- Configured for TypeScript, React, and Next.js
- Integrated with Prettier

### Prettier

- Single quotes
- Semicolons
- Trailing commas
- Line width: 80 characters
- Tab width: 2 spaces

### Husky

- **pre-commit**: Runs lint-staged
- **commit-msg**: Validates commit messages

### Lint-staged

- Formats code with Prettier
- Fixes ESLint errors
- Works only with changed files

## 📦 Dependencies

### Production Dependencies

- React ecosystem (React, Next.js, Material-UI)
- NestJS ecosystem (NestJS, Express, RxJS)
- Utilities (Axios, Styled Components)

### Development Dependencies

- Nx and plugins
- Testing (Jest, Testing Library)
- Linting and formatting (ESLint, Prettier)
- Git hooks (Husky, Commitlint, Lint-staged)

## 🚀 Production Deployment

### Production Build

```bash
# Build all projects
npm run build

# Build specific project
npx nx build frontend
npx nx build api-gateway
npx nx build user-auth-service
npx nx build catalog-service

# Run tests before deployment
npm run test

# Run linting
npm run lint
```

### Production Considerations

- Set up production environment variables in your hosting platform
- Configure production database connections
- Set up RabbitMQ cluster for high availability
- Configure reverse proxy (nginx) for API Gateway
- Set up SSL/TLS certificates
- Configure CORS for production domains
- Set up monitoring and logging
- Configure backup strategies for databases

## 🚀 CI/CD Pipeline

The project uses a **fully automated** GitLab CI/CD pipeline that requires **zero manual configuration**.

### 🤖 Automatic Detection

The pipeline automatically:

- **Detects projects with tests** using `npx nx show projects --with-target=test`
- **Detects projects with build targets** using `npx nx show projects --with-target=build`
- **Runs tests/builds only for changed projects** using `git diff`
- **Handles first commits** by running all tests/builds

### Pipeline Structure

```
stages: [version-check, install, test, build]
```

### Pipeline Stages

1. **Version Check** - Verify Node.js, npm, and Nx versions
2. **Project Structure** - Validate project structure and required files
3. **Install** - Install dependencies with caching
4. **Test** - Automatically detect and test changed projects with tests and coverage
5. **Build** - Automatically detect and build changed projects

### 🎯 How It Works

#### Version Check Stage:

```bash
# Verify Node.js version
node --version

# Verify npm version
npm --version

# Verify Nx workspace
npx nx --version
```

#### Project Structure Stage:

```bash
# Check project structure
ls -la

# Verify microservices exist
ls -la api-gateway/ user-auth-service/ catalog-service/ frontend/ shared/

# Verify required files
test -f package.json && echo "✅ package.json exists"
test -f nx.json && echo "✅ nx.json exists"
```

#### Test Stage:

```bash
# Use known projects with tests to avoid issues
PROJECTS_WITH_TESTS="frontend shared"

# Tests only changed projects with coverage
for project in $PROJECTS_WITH_TESTS; do
  if git diff --name-only HEAD~1 HEAD | grep -q "^$project/"; then
    npx nx test $project --coverage --passWithNoTests
  fi
done

# Upload coverage artifacts if available
if [ -d "coverage" ] && [ "$(ls -A coverage)" ]; then
  echo "✅ Coverage files found, uploading artifacts"
fi
```

#### Build Stage:

```bash
# Automatically finds projects with build targets
PROJECTS_TO_BUILD=$(npx nx show projects --with-target=build)

# Builds only changed projects
for project in $PROJECTS_TO_BUILD; do
  if git diff --name-only HEAD~1 HEAD | grep -q "^$project/"; then
    npx nx build $project
  fi
done
```

### ✅ Benefits

- **Stable Configuration**: Uses known projects to avoid CI/CD failures
- **Smart Detection**: Only processes changed projects
- **Git Support**: Automatically installs git in Docker containers
- **Fallback Safety**: Uses predefined project lists for reliability
- **First Commit Support**: Handles initial commits properly
- **Version Validation**: Ensures correct Node.js, npm, and Nx versions
- **Structure Validation**: Verifies project structure and required files
- **Early Error Detection**: Catches issues before tests and builds
- **Coverage Reports**: Generates and uploads test coverage reports automatically
- **Smart Coverage**: Only runs coverage for projects with tests and changes
- **Robust Artifacts**: Handles missing coverage files gracefully

### Pipeline Triggers

- **Merge Requests**: Runs version-check, project-structure, install, test, build
- **Main Branch**: Runs full pipeline
- **Develop Branch**: Runs full pipeline

## 📝 Additional Information

- **Node.js version**: 22+
- **npm version**: 10.0.0+
- **Supported browsers**: Chrome, Firefox, Safari, Edge (last 2 versions)
- **License**: MIT

## 🤝 Contributing

1. Create a feature branch
2. Make changes
3. Add tests
4. Ensure all tests pass
5. Create a Pull Request

For questions and support, create Issues in the project repository.
