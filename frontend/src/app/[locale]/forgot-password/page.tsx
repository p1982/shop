/**
 * Forgot Password Page - Server Component
 * 
 * Server-side page component for forgot password.
 * Delegates rendering to ForgotPasswordPageClient component.
 * 
 * @component
 */
import ForgotPasswordPageClient from '@/components/ForgotPasswordPage/ForgotPasswordPageClient';

export default function ForgotPasswordPage() {
  return <ForgotPasswordPageClient />;
}

