# Database Migrations

This directory contains database migration files for the user-auth-service.

## Current Status

**⚠️ Important:** Currently, `synchronize: true` is enabled in the TypeORM configuration (see `shared/src/database/connection.ts`). This means:

- ✅ **Development**: Schema changes are automatically applied when the service starts
- ⚠️ **Production**: You should set `synchronize: false` and use migrations instead

## Running Migrations (When synchronize is disabled)

### Method 1: Using the migration script (Recommended)

```bash
# From the user-auth-service directory
cd user-auth-service

# Run all pending migrations
npx ts-node --project tsconfig.app.json run-migration.ts migration:run

# Revert last migration
npx ts-node --project tsconfig.app.json run-migration.ts migration:revert

# Show migration status
npx ts-node --project tsconfig.app.json run-migration.ts migration:show
```

### Method 2: Build and Run

```bash
# Build the project first
nx build user-auth-service

# Then run migrations using compiled JavaScript
cd dist/user-auth-service
npx typeorm migration:run -d src/database/connection.js
```

### Method 3: Using TypeORM CLI directly (after build)

```bash
# Build first
nx build user-auth-service

# Run migrations
cd user-auth-service
npx typeorm migration:run -d dist/user-auth-service/src/database/connection.js
```

## Environment Variables

Make sure you have set up your `.env` file with database credentials:
- `DB_HOST` - Database host (default: localhost)
- `DB_PORT` - Database port (default: 5432)
- `DB_USERNAME` - Database username (default: postgres)
- `DB_PASSWORD` - Database password
- `DB_DATABASE` or `DB_NAME` - Database name (default: shop_auth)

## Migration Files

### 1700000000000-AddPhotoUrlToUser.ts
- **Purpose**: Adds `photoUrl` column to `user_entity` table
- **Field**: `photoUrl` (varchar(500), nullable)
- **Description**: Stores user profile photo URLs

## Notes

- Migrations are automatically run when `synchronize: true` is set in TypeORM config
- For production, set `synchronize: false` and use migrations instead
- Migration timestamps follow format: `YYYYMMDDHHMMSS` (e.g., `1700000000000`)

