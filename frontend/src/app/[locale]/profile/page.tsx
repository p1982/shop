/**
 * Profile Page - Server Component
 * 
 * Server-side page component for user profile.
 * Delegates rendering to ProfilePageClient component.
 * 
 * @component
 */
import ProfilePageClient from '@/components/ProfilePage/ProfilePageClient';

export default function ProfilePage() {
  return <ProfilePageClient />;
}

