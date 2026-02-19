import { User } from '@shop/shared';

/**
 * Session Storage Keys
 * 
 * Constants for sessionStorage keys used throughout the application.
 * Session storage is cleared when the browser tab/window is closed.
 */
const SESSION_KEYS = {
  /** Key for storing JWT access token */
  ACCESS_TOKEN: 'accessToken',
  /** Key for storing current user data */
  USER: 'user',
} as const;

/**
 * Session Storage Helper
 * 
 * Provides utilities for managing authentication data in browser sessionStorage.
 * Session storage persists only for the current browser session (cleared on tab close).
 * 
 * This is used for:
 * - Access tokens (short-lived, cleared on tab close)
 * - Current user data (cleared on tab close)
 * 
 * Note: Refresh tokens are stored in localStorage (via user-store) for persistence.
 * 
 * @example
 * ```typescript
 * import { sessionStorage } from '@/store/user/session-storage';
 * 
 * // Set access token
 * sessionStorage.setAccessToken('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...');
 * 
 * // Get access token
 * const token = sessionStorage.getAccessToken();
 * 
 * // Set user data
 * sessionStorage.setUser({ id: 1, email: 'user@example.com', ... });
 * 
 * // Get user data
 * const user = sessionStorage.getUser();
 * 
 * // Clear all session data
 * sessionStorage.clear();
 * ```
 */
export const sessionStorage = {
  /**
   * Sets or removes the access token in session storage
   * 
   * @param token - JWT access token string, or null to remove
   */
  setAccessToken: (token: string | null) => {
    if (typeof window === 'undefined') return;
    if (token) {
      window.sessionStorage.setItem(SESSION_KEYS.ACCESS_TOKEN, token);
    } else {
      window.sessionStorage.removeItem(SESSION_KEYS.ACCESS_TOKEN);
    }
  },

  /**
   * Gets the access token from session storage
   * 
   * @returns JWT access token string, or null if not found
   */
  getAccessToken: (): string | null => {
    if (typeof window === 'undefined') return null;
    return window.sessionStorage.getItem(SESSION_KEYS.ACCESS_TOKEN);
  },

  /**
   * Sets or removes the current user data in session storage
   * 
   * @param user - User object, or null to remove
   */
  setUser: (user: User | null) => {
    if (typeof window === 'undefined') return;
    if (user) {
      window.sessionStorage.setItem(SESSION_KEYS.USER, JSON.stringify(user));
    } else {
      window.sessionStorage.removeItem(SESSION_KEYS.USER);
    }
  },

  /**
   * Gets the current user data from session storage
   * 
   * @returns User object, or null if not found
   */
  getUser: (): User | null => {
    if (typeof window === 'undefined') return null;
    const userStr = window.sessionStorage.getItem(SESSION_KEYS.USER);
    return userStr ? JSON.parse(userStr) : null;
  },

  /**
   * Clears all session storage data (access token and user)
   * 
   * Used during logout to remove all authentication data.
   */
  clear: () => {
    if (typeof window === 'undefined') return;
    window.sessionStorage.removeItem(SESSION_KEYS.ACCESS_TOKEN);
    window.sessionStorage.removeItem(SESSION_KEYS.USER);
  },
};

