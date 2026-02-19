import { User } from '@shop/shared';
import { sessionStorage } from './user-store';

/**
 * Get the current user from sessionStorage
 * This is a helper function to access user data without using the store
 */
export function getCurrentUser(): User | null {
  return sessionStorage.getUser();
}

/**
 * Get the current access token from sessionStorage
 * This is a helper function to access the token without using the store
 */
export function getAccessToken(): string | null {
  return sessionStorage.getAccessToken();
}

/**
 * Check if user is authenticated
 * Returns true if both access token and user data exist
 */
export function isAuthenticated(): boolean {
  return !!getAccessToken() && !!getCurrentUser();
}
