/**
 * Update Profile Page - Server Component
 * 
 * Server-side page component for updating user profile.
 * Delegates rendering to UpdateProfilePageClient component.
 * 
 * @component
 */
import UpdateProfilePageClient from '@/components/UpdateProfilePage/UpdateProfilePageClient';

export default function UpdateProfilePage() {
  return <UpdateProfilePageClient />;
}

