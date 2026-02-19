'use client';

import { create } from 'zustand';
import { decodeToken } from '@/utils/decodeToken';

/**
 * Email Confirmation Store State Interface
 * 
 * Defines the state structure for the email confirmation store, including:
 * - Confirmation token
 * - User name extracted from token
 * - Loading and error states
 * 
 * @interface EmailConfirmState
 */
interface EmailConfirmState {
  /** Email confirmation token from URL query parameter */
  token: string | null;
  /** User name extracted from token */
  name: string | null;
  /** Loading state for confirmation process */
  loading: boolean;
  /** Error message if token is invalid */
  error: string | null;
  /** Sets the confirmation token */
  setToken: (token: string | null) => void;
  /** Extracts user name from token and sets state */
  setUserFromToken: (token: string) => void;
  /** Clears all state */
  clear: () => void;
}

/**
 * Email Confirmation Store
 * 
 * Zustand store for managing email confirmation state.
 * Used during the email confirmation flow when users click confirmation links.
 * 
 * @example
 * ```typescript
 * import useEmailConfirmStore from '@/store/email-confirm/email-confirm-store';
 * 
 * // In a component
 * const { token, name, error, setUserFromToken, clear } = useEmailConfirmStore();
 * 
 * // Extract user from token
 * setUserFromToken('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...');
 * 
 * // Clear state
 * clear();
 * ```
 */
const useEmailConfirmStore = create<EmailConfirmState>()(set => ({
  token: null,
  name: null,
  loading: false,
  error: null,

  /**
   * Sets the confirmation token
   * 
   * @param token - Confirmation token string, or null to clear
   */
  setToken: (token: string | null) => set({ token }),

  /**
   * Extracts user name from token and sets state
   * 
   * Decodes the JWT token and extracts the user's name.
   * Sets error if token is invalid or doesn't contain name.
   * 
   * @param token - JWT confirmation token
   */
  setUserFromToken: (token: string) => {
    const userInfo = decodeToken(token);

    if (userInfo && userInfo.name) {
      set({
        token,
        name: userInfo.name,
        error: null,
      });
    } else {
      set({
        token,
        name: null,
        error: 'Invalid token payload',
      });
    }
  },

  /**
   * Clears all email confirmation state
   * 
   * Resets token, name, and error to null.
   */
  clear: () => set({ token: null, name: null, error: null }),
}));

export default useEmailConfirmStore;
