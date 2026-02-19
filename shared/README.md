# Shared Library

This directory contains shared TypeScript code used across the entire monorepo, including utility functions and type definitions.

## Structure

```
shared/
├── src/
│   ├── index.ts          # Main export file
│   ├── lib/
│   │   ├── shared.ts     # Shared utility functions
│   │   ├── logging.middleware.ts  # HTTP logging middleware
│   │   ├── global-exception.filter.ts  # Global exception filter
│   │   └── types/        # Type definitions
│   │       ├── index.ts      # Main types export
│   │       ├── common.ts     # Common utility types
│   │       ├── entities.ts   # Entity type definitions
│   │       ├── dtos.ts       # Data Transfer Object types (with class-validator)
│   │       ├── user.ts       # User-related types
│   │       ├── api.ts        # API-related types
│   │       └── database.ts   # Database types
│   └── database/         # Database connection utilities
├── package.json
└── README.md             # This file
```

## Usage

### Import types in your projects:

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

### Add path mapping to your tsconfig.json:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@shop/shared": ["shared/src/index.ts"],
      "@types/*": ["shared/src/lib/types/*"]
    }
  }
}
```

## Type Categories

### Common Types (`common.ts`)

- Basic utility types (ID, Timestamp, SortOrder)
- Pagination and API response types
- Generic utility types (Optional, RequiredFields, DeepPartial, etc.)

### Entity Types (`entities.ts`)

- BaseEntity interface for all entities
- UserEntity - User database entity
- Database entity definitions

### DTO Types (`dtos.ts`)

- Data Transfer Object classes with class-validator decorators
- `CreateUserDto` - User registration DTO with validation
- `LoginDto` - User authentication DTO with validation
- Used with NestJS ValidationPipe for automatic request validation

### User Types (`user.ts`)

- User interface and authentication types
- Signin/Signup request/response types
- API response wrappers

### API Types (`api.ts`)

- API configuration and endpoint types
- Request/response patterns
- Error handling types

### Logging Middleware (`logging.middleware.ts`)

- Centralized HTTP request/response logging
- Automatic logging of all HTTP requests
- Masks sensitive fields (passwords, tokens)
- Logs response status codes and execution time

### Global Exception Filter (`global-exception.filter.ts`)

- Global exception handling for all unhandled exceptions
- Standardized error response format
- Integrated with LoggingMiddleware for error logging

## Best Practices

1. **Keep types focused**: Each file should contain related types
2. **Use descriptive names**: Make type names self-explanatory
3. **Export from index.ts**: Always export new types from the main index file
4. **Document complex types**: Add JSDoc comments for complex interfaces
5. **Version compatibility**: Ensure types work across all projects in the monorepo

## Adding New Types

1. Create or update the appropriate type file
2. Add the export to `index.ts`
3. Update this README if adding new categories
4. Test the types in all consuming projects
