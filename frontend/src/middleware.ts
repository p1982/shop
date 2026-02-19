// Note: Next.js 15+ shows a deprecation warning for middleware,
// but next-intl still uses middleware as the standard approach.
// This warning can be safely ignored until next-intl adds proxy support.
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware({
  ...routing,
  // Always use default locale (English) instead of detecting from Accept-Language header
  localeDetection: false,
});

export const config = {
  // Match only internationalized pathnames
  matcher: [
    // Match all pathnames except for
    // - … if they start with `/api`, `/_next` or `/_vercel`
    // - … the ones containing a dot (e.g. `favicon.ico`)
    '/((?!api|_next|_vercel|.*\\..*).*)',
  ],
};
