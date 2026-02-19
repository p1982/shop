# Migration Guide for User Auth Service

## Current Status

✅ **The `photoUrl` field is already defined in `UserEntity`** (see `src/repository/User.entity.ts` line 57-58).

## Development Mode (synchronize: true)

Currently, `synchronize: true` is enabled in the TypeORM configuration. This means:

- ✅ **No migration needed** - TypeORM automatically syncs the schema when the service starts
- ✅ The `photoUrl` column will be created automatically when you start the service
- ⚠️ **This is only for development** - Never use `synchronize: true` in production!

## Production Mode (synchronize: false)

For production, you should:

1. **Set `synchronize: false`** in your database configuration
2. **Run migrations** to apply schema changes

### Running Migrations

#### Option 1: Using the migration script (Easiest)

```bash
cd user-auth-service
npx ts-node --project tsconfig.app.json run-migration.ts migration:run
```

#### Option 2: Build and run

```bash
# Build the project
nx build user-auth-service

# Run migrations
cd dist/user-auth-service
npx typeorm migration:run -d src/database/connection.js
```

#### Option 3: Manual SQL (If migrations don't work)

If you need to manually add the column, run this SQL:

```sql
ALTER TABLE user_entity 
ADD COLUMN IF NOT EXISTS "photoUrl" VARCHAR(500) NULL;

COMMENT ON COLUMN user_entity."photoUrl" IS 'User profile photo URL';
```

## Verification

To verify the column exists:

```sql
SELECT column_name, data_type, character_maximum_length, is_nullable
FROM information_schema.columns
WHERE table_name = 'user_entity' AND column_name = 'photoUrl';
```

## Migration File

The migration file `src/migrations/1700000000000-AddPhotoUrlToUser.ts` is ready to use when you disable `synchronize` in production.

