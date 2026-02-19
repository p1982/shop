# i18n Setup Guide

This project uses `next-intl` for internationalization (i18n) support. Even if you're currently using only one language, the infrastructure is set up to easily add more languages in the future.

## Structure

```
frontend/
├── messages/
│   ├── en.json          # English translations
│   └── uk.json          # Ukrainian translations
├── src/
│   ├── i18n/
│   │   ├── routing.ts   # i18n routing configuration
│   │   └── request.ts   # Server-side i18n configuration
│   ├── middleware.ts    # Next.js middleware for locale detection
│   └── app/
│       └── [locale]/   # All pages are under locale segment
│           ├── layout.tsx
│           ├── page.tsx
│           ├── signin/
│           └── signup/
```

## How It Works

1. **Middleware** (`src/middleware.ts`): Detects the user's locale and redirects to the appropriate locale path
2. **Routing** (`src/i18n/routing.ts`): Defines supported locales and default locale
3. **Request Config** (`src/i18n/request.ts`): Loads messages for the current locale
4. **Layout** (`src/app/[locale]/layout.tsx`): Wraps all pages with `NextIntlClientProvider`

## Adding Translations

### 1. Add a new translation key

Edit the JSON files in `messages/`:

```json
// messages/en.json
{
  "common": {
    "newKey": "New Value"
  }
}

// messages/uk.json
{
  "common": {
    "newKey": "Нове значення"
  }
}
```

### 2. Use translations in components

#### Server Components

```tsx
import { useTranslations } from 'next-intl';

export default function MyPage() {
  const t = useTranslations('common');
  return <h1>{t('newKey')}</h1>;
}
```

#### Client Components

```tsx
'use client';
import { useTranslations } from 'next-intl';

export default function MyComponent() {
  const t = useTranslations('common');
  return <button>{t('newKey')}</button>;
}
```

### 3. Use translations with parameters

```json
{
  "validation": {
    "minLength": "Must contain at least {min} characters"
  }
}
```

```tsx
const t = useTranslations('validation');
t('minLength', { min: 8 }); // "Must contain at least 8 characters"
```

## Navigation

Always use the `Link` component from `@/i18n/routing` instead of Next.js's default `Link`:

```tsx
import { Link } from '@/i18n/routing';

<Link href="/signin">Sign In</Link>;
```

This ensures that the locale is preserved in the URL.

## Language Switcher

A `LanguageSwitcher` component is available at `src/components/LanguageSwitcher/LanguageSwitcher.tsx`. You can use it anywhere in your app:

```tsx
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher';

<LanguageSwitcher />;
```

## Adding a New Language

1. Add the locale to `src/i18n/routing.ts`:

```typescript
export const routing = defineRouting({
  locales: ['en', 'uk', 'de'], // Add 'de' for German
  defaultLocale: 'en',
});
```

2. Create a new translation file `messages/de.json`:

```json
{
  "common": {
    "loading": "Laden..."
  }
}
```

3. The middleware will automatically handle the new locale!

## Current Supported Locales

- `en` - English (default)
- `uk` - Ukrainian

## URL Structure

- `/` → Redirects to `/en` (default locale)
- `/en` → English version
- `/uk` → Ukrainian version
- `/en/signin` → Sign in page in English
- `/uk/signin` → Sign in page in Ukrainian

## Best Practices

1. **Always use translation keys** instead of hardcoded strings
2. **Use nested keys** for better organization (e.g., `auth.signin.title`)
3. **Keep translations consistent** across all language files
4. **Use the i18n Link component** for all internal navigation
5. **Test with multiple locales** to ensure UI doesn't break with longer/shorter text
