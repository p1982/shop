/**
 * Reset Password Page - Server Component
 * 
 * Server-side page component for resetting password.
 * Delegates rendering to ResetPasswordPageClient component.
 * 
 * @component
 */
import ResetPasswordPageClient from '@/components/ResetPasswordPage/ResetPasswordPageClient';

export default function ResetPasswordPage() {
  return <ResetPasswordPageClient />;
}

