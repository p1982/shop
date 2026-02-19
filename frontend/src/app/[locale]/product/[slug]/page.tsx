/**
 * Product Page - Server Component
 * 
 * Server-side page component for product detail.
 * Delegates rendering to ProductPageClient component.
 * 
 * @component
 */
import ProductPageClient from '@/components/ProductPage/ProductPageClient';

export default function ProductPage() {
  return <ProductPageClient />;
}
