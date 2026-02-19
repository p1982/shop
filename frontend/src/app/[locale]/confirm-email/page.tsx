/**
 * Email Confirmation Page - Server Component
 * 
 * Server-side page component for email confirmation.
 * Delegates rendering to EmailConfirmationPageClient component.
 * 
 * @component
 */
import EmailConfirmationPageClient from '@/components/EmailConfirmationPage/EmailConfirmationPageClient';

export default function EmailConfirmationPage() {
  return <EmailConfirmationPageClient />;
}
