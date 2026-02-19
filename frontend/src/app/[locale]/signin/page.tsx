/**
 * Signin Page - Server Component
 * 
 * Server-side page component for user signin.
 * Delegates rendering to SigninPageClient component.
 * 
 * @component
 */
import SigninPageClient from '@/components/SigninPage/SigninPageClient';

export default function SigninPage() {
  return <SigninPageClient />;
}
