# Environment Files Structure

## Root Level (.env)

```
shop/
├── .env                    # Global environment variables
├── .env.local             # Local overrides (gitignored)
├── .env.example           # Template for environment variables
```

## Application Level

```
shop/
├── backend/
│   ├── .env               # Backend-specific variables
│   ├── .env.local         # Local backend overrides
│   └── .env.example       # Backend environment template
├── frontend/
│   ├── .env.local         # Frontend-specific variables
│   ├── .env.development   # Development environment
│   ├── .env.production    # Production environment
│   └── .env.example       # Frontend environment template
```

## Environment File Priority (Next.js)

1. `.env.local` (always loaded, except in test)
2. `.env.development` / `.env.production` (based on NODE_ENV)
3. `.env`

## Environment File Priority (NestJS)

1. `.env.local`
2. `.env.development` / `.env.production`
3. `.env`

## Recommended Structure

### Root .env.example

```bash
# Application
NODE_ENV=development
APP_NAME=Shop Project
APP_VERSION=1.0.0

# Database
DATABASE_URL=postgresql://localhost:5432/shop_dev

# External APIs
EXTERNAL_API_BASE_URL=https://api.example.com
EXTERNAL_API_KEY=your-api-key-here

# Monitoring
SENTRY_DSN=your-sentry-dsn-here
LOG_LEVEL=debug
```

### Backend .env.example

```bash
# Backend specific
PORT=3001
API_PREFIX=api/v1

# Database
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
# Frontend specific
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_APP_NAME=Shop Project
NEXT_PUBLIC_APP_VERSION=1.0.0

# Analytics
NEXT_PUBLIC_GA_ID=your-google-analytics-id
NEXT_PUBLIC_SENTRY_DSN=your-sentry-dsn

# External Services
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
NEXT_PUBLIC_MAPBOX_TOKEN=your-mapbox-token
```

## Security Notes

1. **Never commit .env files** - Add to .gitignore
2. **Always commit .env.example** - Template for other developers
3. **Use different prefixes**:
   - `NEXT_PUBLIC_` for client-side variables (Next.js)
   - No prefix for server-side only variables
4. **Validate environment variables** on application startup
5. **Use environment-specific files** for different deployments

## Usage in Code

### Next.js (Frontend)

```typescript
// Client-side (must have NEXT_PUBLIC_ prefix)
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

// Server-side
const jwtSecret = process.env.JWT_SECRET;
```

### NestJS (Backend)

```typescript
// In service or controller
@Injectable()
export class ConfigService {
  private readonly apiUrl = process.env.API_URL;
  private readonly jwtSecret = process.env.JWT_SECRET;
}
```

## Deployment

### Development

- Use `.env.local` for local overrides
- Copy `.env.example` to `.env` and fill values

### Production

- Set environment variables in deployment platform
- Use platform-specific environment management
- Never use .env files in production containers
