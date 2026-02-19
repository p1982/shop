/**
 * Change Password Page - Server Component
 * 
 * Server-side page component for changing password.
 * Delegates rendering to ChangePasswordPageClient component.
 * 
 * @component
 */
import ChangePasswordPageClient from '@/components/ChangePasswordPage/ChangePasswordPageClient';

export default function ChangePasswordPage() {
  return <ChangePasswordPageClient />;
}

