/**
 * Cart Page - Server Component
 * 
 * Server-side page component for cart.
 * Delegates rendering to CartPageClient component.
 * 
 * @component
 */
import CartPageClient from '@/components/CartPage/CartPageClient';

export default function CartPage() {
  return <CartPageClient />;
}

