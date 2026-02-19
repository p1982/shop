import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import cartService from '@/api/cart-service';
import { CartEntity, CartItemEntity, ProductEntity } from '@shop/shared';

/**
 * Cart Store State Interface
 * 
 * Defines the state structure for the cart store, including:
 * - Cart data (cart entity, items, totals)
 * - Cart operations (add, update, remove, clear)
 * - Loading states
 * 
 * @interface CartState
 */
interface CartState {
  cart: CartEntity | null;
  items: Record<number, CartItemEntity>;
  itemIds: number[];
  loading: boolean;
  total: number;
  itemCount: number;
  addItem: (productId: number, quantity?: number) => Promise<void>;
  updateItem: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  fetchCart: () => Promise<void>;
  calculateTotal: () => number;
  calculateItemCount: () => number;
}

/**
 * Cart Store
 * 
 * Zustand store for managing shopping cart state, including:
 * - Cart items and quantities
 * - Cart totals and item counts
 * - Cart operations (add, update, remove, clear)
 * - Loading states
 * 
 * State is persisted to localStorage for better UX.
 * 
 * @example
 * ```typescript
 * import useCartStore from '@/store/cart/cart-store';
 * 
 * // In a component
 * const { items, total, itemCount, loading, addItem, removeItem } = useCartStore();
 * 
 * // Add item to cart
 * await addItem(123, 2); // productId: 123, quantity: 2
 * 
 * // Update item quantity
 * await updateItem(456, 3); // itemId: 456, new quantity: 3
 * 
 * // Remove item from cart
 * await removeItem(456); // itemId: 456
 * 
 * // Clear entire cart
 * await clearCart();
 * 
 * // Fetch cart from server
 * await fetchCart();
 * 
 * // Calculate totals
 * const total = calculateTotal();
 * const count = calculateItemCount();
 * ```
 */
const useCartStore = create<CartState>()(
  persist(
    set => ({
      cart: null,
      items: {},
      itemIds: [],
      loading: false,
      total: 0,
      itemCount: 0,
      addItem: async (productId: number, quantity: number = 1) => {
        set({ loading: true });
        try {
          await cartService.addItem(productId, quantity);
          await useCartStore.getState().fetchCart();
        } catch (error) {
          console.error('Error adding item to cart:', error);
          throw error;
        } finally {
          set({ loading: false });
        }
      },
      updateItem: async (itemId: number, quantity: number) => {
        set({ loading: true });
        try {
          await cartService.updateItem(itemId, quantity);
          await useCartStore.getState().fetchCart();
        } catch (error) {
          console.error('Error updating cart item:', error);
          throw error;
        } finally {
          set({ loading: false });
        }
      },
      removeItem: async (itemId: number) => {
        set({ loading: true });
        try {
          await cartService.removeItem(itemId);
          await useCartStore.getState().fetchCart();
        } catch (error) {
          console.error('Error removing cart item:', error);
          throw error;
        } finally {
          set({ loading: false });
        }
      },
      clearCart: async () => {
        set({ loading: true });
        try {
          await cartService.clearCart();
          set({
            cart: null,
            items: {},
            itemIds: [],
            total: 0,
            itemCount: 0,
          });
        } catch (error) {
          console.error('Error clearing cart:', error);
          throw error;
        } finally {
          set({ loading: false });
        }
      },
      fetchCart: async () => {
        set({ loading: true });
        try {
          const response = await cartService.getCart();
          if (response?.data) {
            const cart = response.data as CartEntity;
            const itemsArray = (cart as any).items || [];
            const itemsMap = itemsArray.reduce((acc: Record<number, CartItemEntity>, item: CartItemEntity) => {
              const itemId = typeof item.id === 'number' ? item.id : Number(item.id);
              acc[itemId] = item;
              return acc;
            }, {});
            
            let total = 0;
            let itemCount = 0;
            Object.values(itemsMap).forEach((item: CartItemEntity) => {
              const product = (item as any).product as ProductEntity | undefined;
              const price = product?.price || 0;
              const quantity = item.quantity || 0;
              total += price * quantity;
              itemCount += quantity;
            });

            set({
              cart,
              items: itemsMap,
              itemIds: Object.keys(itemsMap).map(id => Number(id)),
              total,
              itemCount,
            });
          }
        } catch (error) {
          console.error('Error fetching cart:', error);
        } finally {
          set({ loading: false });
        }
      },
      calculateTotal: () => {
        const state = useCartStore.getState();
        return Object.values(state.items).reduce((sum, item) => {
          const product = (item as any).product as ProductEntity | undefined;
          const price = product?.price || 0;
          const quantity = item.quantity || 0;
          return sum + price * quantity;
        }, 0);
      },
      calculateItemCount: () => {
        const state = useCartStore.getState();
        return Object.values(state.items).reduce((sum, item) => {
          return sum + (item.quantity || 0);
        }, 0);
      },
    }),
    {
      name: 'cart-storage',
      partialize: state => ({
        items: state.items,
        itemIds: state.itemIds,
        total: state.total,
        itemCount: state.itemCount,
      }),
    },
  ),
);

export default useCartStore;

