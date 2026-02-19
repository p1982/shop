# Web Application Architecture

(https://res.cloudinary.com/dmitpknar/image/upload/v1760808996/Screenshot_2025-10-18_at_20.34.53_hgccct.png)

## 🏗️ Overview

This document describes the architecture of the Shop project - a modern e-commerce web application built using Nx monorepo architecture.

## 📊 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Layer                             │
├─────────────────────────────────────────────────────────────────┤
│  Frontend (Next.js)                                             │
│  - React 19                                                     │
│  - TypeScript                                                   │
│  - Material-UI                                                  │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API Gateway Layer                          │
├─────────────────────────────────────────────────────────────────┤
│  Load Balancer / Reverse Proxy                                  │
│  - Nginx / Cloudflare                                           │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Application Layer                            │
├─────────────────────────────────────────────────────────────────┤
│  Microservices (NestJS)                                         │
│  ├── API Gateway                                                │
│  ├── User Auth Service                                          │
│  └── Catalog Service                                            │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Data Layer                                 │
├─────────────────────────────────────────────────────────────────┤
│  Databases                                                      │
│  └──  PostgreSQL (Primary)                                      │
└─────────────────────────────────────────────────────────────────┘
```

## 🎯 Architecture Principles

### 1. **Monorepo Structure**

- **Single Repository**: All projects managed in one repository
- **Shared Dependencies**: Common packages and configurations
- **Consistent Tooling**: Unified linting, testing, and building
- **Cross-Project Dependencies**: Easy sharing of code and types

## 🏢 Project Structure

### Frontend Architecture

```
frontend/
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── globals.css        # Global styles
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Home page
│   ├── components/            # Reusable components
│   │   ├── ui/                # Basic UI components
│   │   ├── forms/             # Form components
│   │   ├── layout/            # Layout components
│   │   └── features/          # Feature-specific components
│   ├── lib/                   # Utility functions
│   │   ├── auth.ts            # Authentication utilities
│   │   ├── api.ts             # API client
│   │   ├── utils.ts           # General utilities
│   │   └── validations.ts     # Form validations
│   ├── hooks/                 # Custom React hooks
│   │   └──  useAuth.ts         # Authentication hook
│   └── store/                 # State management
│       ├── authStore.ts       # Authentication state
│       ├── productStore.ts    # Product state
│       └── categoryStore.ts   # Category state
```

### Microservices Architecture

```
api-gateway/
├── src/
│   ├── app/                   # Application layer
│   │   ├── app.controller.ts  # Main controller
│   │   ├── health.service.ts  # Health check service
│   │   ├── resilient-microservice-client.service.ts  # Circuit breaker
│   │   └── microservice-client.service.ts  # Microservice client
│   └── main.ts               # Entry point

user-auth-service/
├── src/
│   ├── app/                   # Application layer
│   │   ├── app.controller.ts  # Main controller
│   │   ├── health.service.ts  # Health check service
│   │   └── app.module.ts      # Main module
│   ├── auth/                  # Authentication module
│   │   ├── auth.controller.ts # Auth controller
│   │   ├── auth.service.ts    # Auth service
│   │   ├── auth.module.ts     # Auth module
│   │   ├── hash.service.ts    # Password hashing service
│   │   └── token.service.ts   # JWT token service
│   ├── repository/            # Data access layer
│   │   ├── User.entity.ts     # User entity
│   │   └── user.repository.ts # User repository
│   └── main.ts                # Application entry point

catalog-service/
├── src/
│   ├── app/                   # Application layer
│   │   ├── app.controller.ts  # Main controller
│   │   ├── health.service.ts  # Health check service
│   │   └── app.module.ts      # Main module
│   └── main.ts                # Application entry point
```

### UI Library Architecture

```
ui/
├── src/
│   ├── components/            # Reusable components
│   │   ├── atoms/            # Basic building blocks
│   │   │   ├── Button/        # Button component
│   │   │   ├── Input/         # Input component
│   │   │   └── Typography/    # Text components
│   │   ├── molecules/        # Composite components
│   │   │   ├── SearchBox/     # Search input with button
│   │   │   ├── ProductCard/   # Product display card
│   │   │   └── UserMenu/      # User dropdown menu
│   │   ├── organisms/         # Complex components
│   │   │   ├── Header/        # Site header
│   │   │   ├── ProductGrid/   # Product listing
│   │   │   └── CheckoutForm/  # Checkout process
│   │   └── templates/         # Page layouts
│   │       ├── AuthLayout/    # Authentication pages
│   │       ├── DashboardLayout/ # Dashboard pages
│   │       └── PublicLayout/  # Public pages
│   ├── hooks/                 # Shared hooks
│   ├── utils/                 # Utility functions
│   ├── styles/                # Component styles
│   └── types/                 # Component types

```

## 🔄 Data Flow

### 1. **User Authentication Flow**

```
User → Frontend → API Gateway → Auth Service → Database
  ↓
JWT Token → Frontend Storage → Subsequent Requests
```

### 2. **Product Search Flow**

```
User Query → Frontend → API Gateway → Product Service → Elasticsearch
  ↓
Results → Product Service → Database (for details) → Frontend
```

## 🗄️ Database Design

### Primary Database (PostgreSQL)

(https://res.cloudinary.com/dmitpknar/image/upload/v1760967067/Screenshot_2025-10-20_at_10.58.35_mxy8ki.png)

```sql
-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Products table
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category_id UUID REFERENCES categories(id),
    imgUrl VARCHAR(255) NOT NULL
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Categoty Table
CREATE TABLE categoies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Favorite Table
CREATE TABLE favorities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES UNIQUE users(id),
    product_id UUID REFERENCES UNIQUE products(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

## 🔐 Security Architecture

### 1. **Authentication & Authorization**

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   API Gateway   │    │   Microservices │
│                 │    │                 │    │                 │
│ JWT Token       │───▶│ Token Validation│───▶│ Role-based      │
│ Storage         │    │ Rate Limiting   │    │ Authorization   │
│ Refresh Logic   │    │ CORS Handling   │    │ Permission      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### 2. **Data Protection**

- **Encryption**: All sensitive data encrypted at rest
- **HTTPS**: All communications encrypted in transit
- **Input Validation**: All inputs validated and sanitized
- **SQL Injection Prevention**: Parameterized queries only
- **XSS Protection**: Content Security Policy headers

## 🔧 Development Workflow

### 1. **Local Development**

```bash
# Start all services
npm run dev

# Start specific service
npx nx serve frontend
npx nx serve api-gateway
npx nx serve user-auth-service
npx nx serve catalog-service

# Run tests
npm run test

# Run linting
npm run lint
```

### 2. **CI/CD Pipeline**

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Code      │    │   Build     │    │   Test      │    │   Deploy    │
│   Commit    │───▶│   &         │───▶│   &         │───▶│   to        │
│             │    │   Package   │    │   Quality   │    │   Staging   │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
                                                              │
                                                              ▼
                                                   ┌─────────────┐
                                                   │   Deploy    │
                                                   │   to        │
                                                   │   Production│
                                                   └─────────────┘
```

---

## 📚 Additional Resources

- [Nx Documentation](https://nx.dev/)
- [Next.js Documentation](https://nextjs.org/docs)
- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---
