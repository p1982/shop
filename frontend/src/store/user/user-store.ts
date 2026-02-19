import { create } from 'zustand';
import { UserSignupRequest, UserSigninRequest, UserLoginResponse } from '@shop/shared';
import { persist } from 'zustand/middleware';
import authService from '@/api/auth-service';
import { sessionStorage } from './session-storage';

/**
 * User Store State Interface
 * 
 * Defines the state structure for the user store, including:
 * - Authentication tokens (refresh token)
 * - User authentication operations (signin, signup, logout)
 * - Loading states
 * 
 * @interface UserState
 */
interface UserState {
  refreshToken: string | null;
  loading: boolean;
  setRefreshToken: (token: string | null) => void;
  fetchUser: (user: UserSigninRequest) => Promise<UserLoginResponse | null>;
  fetchSignup: (user: UserSignupRequest) => Promise<UserLoginResponse | null>;
  logout: () => void;
}

/**
 * User Store
 * 
 * Zustand store for managing user authentication state, including:
 * - Refresh token (persisted in localStorage)
 * - User authentication operations (signin, signup, logout)
 * - Loading states
 * 
 * Note: Access tokens and user data are stored in sessionStorage (via session-storage.ts)
 * for security (cleared on tab close). Refresh tokens are persisted in localStorage.
 * 
 * @example
 * ```typescript
 * import useUserStore from '@/store/user/user-store';
 * 
 * // In a component
 * const { loading, fetchUser, fetchSignup, logout } = useUserStore();
 * 
 * // Sign in existing user
 * const response = await fetchUser({
 *   email: 'user@example.com',
 *   password: 'SecurePass123'
 * });
 * 
 * // Sign up new user
 * const signupResponse = await fetchSignup({
 *   email: 'newuser@example.com',
 *   password: 'SecurePass123',
 *   name: 'John Doe'
 * });
 * 
 * // Logout
 * logout();
 * ```
 */
const useUserStore = create<UserState>()(
  persist(
    set => ({
      refreshToken: null,
      loading: false,

      /**
       * Sets the refresh token in the store
       * 
       * @param token - Refresh token string, or null to remove
       */
      setRefreshToken: (token: string | null) => {
        set({ refreshToken: token });
      },

      /**
       * Authenticate an existing user (sign in)
       * 
       * Validates user credentials and stores authentication tokens.
       * Access token and user data are stored in sessionStorage.
       * Refresh token is stored in localStorage (persisted).
       * 
       * @param user - User credentials (email, password)
       * @returns Promise resolving to user login response with tokens, or null on error
       */
      fetchUser: async (user: UserSigninRequest) => {
        set({ loading: true });
        try {
          const response = await authService.signin(user);
          if (response) {
            // Store refresh token in localStorage (persisted)
            set({ refreshToken: response.refreshToken ?? null });
            // Store access token and user in sessionStorage
            sessionStorage.setAccessToken(response.accessToken ?? null);
            sessionStorage.setUser(response.user ?? null);
          }
          return response;
        } catch {
          return null;
        } finally {
          set({ loading: false });
        }
      },
      /**
       * Register a new user (sign up)
       * 
       * Creates a new user account and stores authentication tokens.
       * Access token and user data are stored in sessionStorage.
       * Refresh token is stored in localStorage (persisted).
       * 
       * @param user - User registration data (email, password, name, optional role)
       * @returns Promise resolving to user login response with tokens, or null on error
       */
      fetchSignup: async (user: UserSignupRequest) => {
        set({ loading: true });
        try {
          const response = await authService.signup(user);
          if (response) {
            // Store refresh token in localStorage (persisted)
            set({ refreshToken: response.refreshToken ?? null });
            // Store access token and user in sessionStorage
            sessionStorage.setAccessToken(response.accessToken ?? null);
            sessionStorage.setUser(response.user ?? null);
          }
          return response;
        } catch {
          return null;
        } finally {
          set({ loading: false });
        }
      },
      /**
       * Logout user
       * 
       * Clears all authentication data:
       * - Removes refresh token from localStorage
       * - Clears access token and user data from sessionStorage
       */
      logout: () => {
        set({ refreshToken: null });
        sessionStorage.clear();
      },
    }),
    {
      name: 'user-storage',
      // Only persist refreshToken
      partialize: state => ({
        refreshToken: state.refreshToken,
      }),
    },
  ),
);

export default useUserStore;
