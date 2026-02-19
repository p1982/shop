import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import favoriteService from '@/api/favorite-service';
import { ProductEntity } from '@shop/shared';

/**
 * Favorite Store State Interface
 * 
 * Defines the state structure for the favorite store, including:
 * - Favorite products data
 * - Favorite operations (add, remove, toggle, check)
 * - Loading states
 * 
 * @interface FavoriteState
 */
interface FavoriteState {
  favorites: Record<number, ProductEntity>;
  favoriteIds: number[];
  loading: boolean;
  isFavorite: (productId: number) => boolean;
  addFavorite: (productId: number) => Promise<void>;
  removeFavorite: (productId: number) => Promise<void>;
  toggleFavorite: (productId: number) => Promise<void>;
  fetchFavorites: () => Promise<void>;
  checkFavorite: (productId: number) => Promise<void>;
}

/**
 * Favorite Store
 * 
 * Zustand store for managing favorite products state, including:
 * - Favorite products list
 * - Favorite operations (add, remove, toggle, check)
 * - Loading states
 * 
 * State is persisted to localStorage for better UX.
 * 
 * @example
 * ```typescript
 * import useFavoriteStore from '@/store/favorite/favorite-store';
 * 
 * // In a component
 * const { favorites, favoriteIds, isFavorite, toggleFavorite } = useFavoriteStore();
 * 
 * // Check if product is favorite
 * const isFav = isFavorite(123);
 * 
 * // Toggle favorite status
 * await toggleFavorite(123);
 * 
 * // Add favorite
 * await addFavorite(123);
 * 
 * // Remove favorite
 * await removeFavorite(123);
 * 
 * // Fetch all favorites
 * await fetchFavorites();
 * 
 * // Check favorite status from server
 * await checkFavorite(123);
 * ```
 */
const useFavoriteStore = create<FavoriteState>()(
  persist(
    set => ({
      favorites: {},
      favoriteIds: [],
      loading: false,
      isFavorite: (productId: number) => {
        const state = useFavoriteStore.getState();
        return state.favoriteIds.includes(productId);
      },
      addFavorite: async (productId: number) => {
        try {
          await favoriteService.addFavorite(productId);
          set(state => ({
            favoriteIds: [...state.favoriteIds, productId],
          }));
        } catch (error: any) {
          // Silently handle 404 errors (endpoint not implemented yet)
          if (error?.response?.status !== 404) {
            console.error('Error adding favorite:', error);
          }
          // Don't throw for 404, just update local state
          if (error?.response?.status !== 404) {
            throw error;
          }
          // For 404, still update local state for better UX
          set(state => ({
            favoriteIds: [...state.favoriteIds, productId],
          }));
        }
      },
      removeFavorite: async (productId: number) => {
        try {
          await favoriteService.removeFavorite(productId);
          set(state => ({
            favoriteIds: state.favoriteIds.filter(id => id !== productId),
            favorites: Object.fromEntries(
              Object.entries(state.favorites).filter(([id]) => Number(id) !== productId)
            ),
          }));
        } catch (error: any) {
          // Silently handle 404 errors (endpoint not implemented yet)
          if (error?.response?.status !== 404) {
            console.error('Error removing favorite:', error);
          }
          // Don't throw for 404, just update local state
          if (error?.response?.status !== 404) {
            throw error;
          }
          // For 404, still update local state for better UX
          set(state => ({
            favoriteIds: state.favoriteIds.filter(id => id !== productId),
            favorites: Object.fromEntries(
              Object.entries(state.favorites).filter(([id]) => Number(id) !== productId)
            ),
          }));
        }
      },
      toggleFavorite: async (productId: number) => {
        const state = useFavoriteStore.getState();
        if (state.isFavorite(productId)) {
          await state.removeFavorite(productId);
        } else {
          await state.addFavorite(productId);
        }
      },
      fetchFavorites: async () => {
        set({ loading: true });
        try {
          const response = await favoriteService.getFavorites();
          if (response?.data) {
            const favoritesArray = Array.isArray(response.data) ? response.data : [response.data];
            const favoritesMap = favoritesArray.reduce((acc: Record<number, ProductEntity>, favorite: any) => {
              const product = favorite.product || favorite;
              if (product?.id) {
                const productId = typeof product.id === 'number' ? product.id : Number(product.id);
                acc[productId] = product;
              }
              return acc;
            }, {});
            set({
              favorites: favoritesMap,
              favoriteIds: Object.keys(favoritesMap).map(id => Number(id)),
            });
          }
        } catch (error: any) {
          // Silently handle 404 errors (endpoint not implemented yet)
          if (error?.response?.status !== 404) {
            console.error('Error fetching favorites:', error);
          }
        } finally {
          set({ loading: false });
        }
      },
      checkFavorite: async (productId: number) => {
        try {
          const response = await favoriteService.checkFavorite(productId);
          if (response?.data === true) {
            set(state => {
              if (!state.favoriteIds.includes(productId)) {
                return {
                  favoriteIds: [...state.favoriteIds, productId],
                };
              }
              return state;
            });
          } else {
            set(state => ({
              favoriteIds: state.favoriteIds.filter(id => id !== productId),
            }));
          }
        } catch (error: any) {
          // Silently handle 404 errors (endpoint not implemented yet)
          if (error?.response?.status !== 404) {
            console.error('Error checking favorite:', error);
          }
        }
      },
    }),
    {
      name: 'favorite-storage',
      partialize: state => ({
        favoriteIds: state.favoriteIds,
        favorites: state.favorites,
      }),
    },
  ),
);

export default useFavoriteStore;

