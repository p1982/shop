/**
 * Policy Page - Server Component
 * 
 * Server-side page component for privacy policy.
 * Delegates rendering to PolicyPageClient component.
 * 
 * @component
 */
import PolicyPageClient from '@/components/PolicyPage/PolicyPageClient';

export default function PolicyPage() {
  return <PolicyPageClient />;
}
