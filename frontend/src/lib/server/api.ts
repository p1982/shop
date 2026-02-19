import { CategoryEntity, ProductEntity, ENDPOINTS } from '@shop/shared';

/**
 * Server-side API functions
 * 
 * These functions use native fetch for server-side rendering.
 * They don't use axios interceptors or client-side state.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:4200/api';

/**
 * Get all categories from the server
 */
export async function getCategories(locale?: string): Promise<CategoryEntity[]> {
  try {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (locale) {
      headers['Accept-Language'] = locale === 'uk' || locale === 'ua' ? 'uk' : 'en';
    }

    const response = await fetch(`${API_BASE_URL}${ENDPOINTS.CATEGORIES}`, {
      headers,
      next: { revalidate: 60 }, // Revalidate every 60 seconds
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch categories: ${response.statusText}`);
    }

    const data = await response.json();
    return Array.isArray(data) ? data : data.data || [];
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

/**
 * Get latest products from the server
 */
export async function getLatestProducts(
  limit: number = 5,
  locale?: string,
): Promise<ProductEntity[]> {
  try {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (locale) {
      headers['Accept-Language'] = locale === 'uk' || locale === 'ua' ? 'uk' : 'en';
    }

    const params = new URLSearchParams({
      limit: limit.toString(),
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });

    const response = await fetch(
      `${API_BASE_URL}${ENDPOINTS.PRODUCTS}?${params.toString()}`,
      {
        headers,
        next: { revalidate: 60 }, // Revalidate every 60 seconds
      },
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch products: ${response.statusText}`);
    }

    const data = await response.json();
    
    // Handle paginated response
    if (data.data && Array.isArray(data.data)) {
      return data.data;
    }
    
    // Handle array response
    if (Array.isArray(data)) {
      return data;
    }

    return [];
  } catch (error) {
    console.error('Error fetching latest products:', error);
    return [];
  }
}
