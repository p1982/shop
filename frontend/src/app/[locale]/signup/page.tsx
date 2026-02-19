/**
 * Signup Page - Server Component
 * 
 * Server-side page component for user signup.
 * Delegates rendering to SignupPageClient component.
 * 
 * @component
 */
import SignupPageClient from '@/components/SignupPage/SignupPageClient';

export default function SignupPage() {
  return <SignupPageClient />;
}
