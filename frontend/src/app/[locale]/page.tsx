/**
 * Home Page - Server Component
 * 
 * Main landing page of the application.
 * Handles server-side rendering of categories and latest products.
 * 
 * @component
 */

import { CategoryEntity, ProductEntity } from '@shop/shared';
import { getCategories, getLatestProducts } from '@/lib/server/api';
import HomePageClient from '@/components/HomePage/HomePageClient';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  // Fetch data on the server
  const [categories, latestProducts] = await Promise.all([
    getCategories(locale),
    getLatestProducts(5, locale),
  ]);

  return (
    <HomePageClient
      initialCategories={categories}
      initialLatestProducts={latestProducts}
    />
  );
}
