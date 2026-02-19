/**
 * Helper functions for i18n support
 *
 * These utilities help extract language from requests and provide
 * fallback mechanisms for when i18n is not available.
 */

/**
 * Extract language code from Accept-Language header or query parameter
 *
 * @param acceptLanguage - Accept-Language header value (e.g., 'en-US,en;q=0.9,uk;q=0.8')
 * @param queryLang - Optional language from query parameter
 * @param defaultLang - Default language if none found (default: 'en')
 * @returns Language code ('en' or 'uk')
 */
export function extractLanguage(
  acceptLanguage?: string,
  queryLang?: string,
  defaultLang = 'en',
): string {
  // Check query parameter first (highest priority)
  if (queryLang && ['en', 'uk'].includes(queryLang.toLowerCase())) {
    return queryLang.toLowerCase();
  }

  // Parse Accept-Language header
  if (acceptLanguage) {
    const languages = acceptLanguage
      .split(',')
      .map((lang) => {
        const [code, q = 'q=1'] = lang.trim().split(';');
        const quality = parseFloat(q.replace('q=', ''));
        return { code: code.toLowerCase().split('-')[0], quality };
      })
      .filter((lang) => ['en', 'uk'].includes(lang.code))
      .sort((a, b) => b.quality - a.quality);

    if (languages.length > 0) {
      return languages[0].code;
    }
  }

  return defaultLang;
}

/**
 * Extract language from request headers or query
 *
 * @param headers - Request headers object
 * @param query - Request query object
 * @returns Language code ('en' or 'uk')
 */
export function getLanguageFromRequest(
  headers: Record<string, string | string[] | undefined>,
  query?: Record<string, string | string[] | undefined>,
): string {
  const acceptLanguage = Array.isArray(headers['accept-language'])
    ? headers['accept-language'][0]
    : headers['accept-language'];

  const queryLang = query
    ? Array.isArray(query['lang'])
      ? query['lang'][0]
      : query['lang']
    : undefined;

  return extractLanguage(acceptLanguage, queryLang);
}
