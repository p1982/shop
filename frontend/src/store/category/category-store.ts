import { create } from 'zustand';
import { CategoryEntity, CategoryResponse, CategoriesResponse } from '@shop/shared';
import { persist } from 'zustand/middleware';
import categoryService from '@/api/category-services';

/**
 * Category Store State Interface
 * 
 * Defines the state structure for the category store, including:
 * - Category data (single category, categories list)
 * - Loading states
 * 
 * @interface CategoryState
 */
interface CategoryState {
  categories: Record<number, CategoryEntity>;
  categoriesId: number[];
  category: CategoryEntity | null;
  loading: boolean;
  setCategories: (categories: Record<number, CategoryEntity>) => void;
  setCategory: (category: CategoryEntity | null) => void;
  fetchCategories: (id?:number) => Promise<CategoryResponse | CategoriesResponse | null>;
}

/**
 * Session Storage Keys for Categories
 * 
 * Constants for sessionStorage keys used to persist category data.
 */
const SESSION_KEYS = {
  /** Key for storing single category */
  CATEGORY: 'category',
  /** Key for storing all categories */
  CATEGORIES: 'categories',
} as const;

/**
 * Category Session Storage Helper
 * 
 * Provides utilities for managing category data in browser sessionStorage.
 * 
 * @example
 * ```typescript
 * import { sessionStorage } from '@/store/category/category-store';
 * 
 * // Save categories
 * sessionStorage.setCategory(null, categoriesMap);
 * 
 * // Get categories
 * const categories = sessionStorage.getCategories();
 * ```
 */
export const sessionStorage = {
  setCategory: (category?: CategoryEntity | null, categories?: Record<number, CategoryEntity>) => {
    if (category) {
      window.sessionStorage.setItem(SESSION_KEYS.CATEGORY, JSON.stringify(category));
    } else if (categories) {
      window.sessionStorage.setItem(SESSION_KEYS.CATEGORIES, JSON.stringify(categories));
    } else {
      window.sessionStorage.removeItem(SESSION_KEYS.CATEGORIES);
      window.sessionStorage.removeItem(SESSION_KEYS.CATEGORY);
    }
  },
  getCategory: (): CategoryEntity | null => {
    if (typeof window === 'undefined') return null;
    const categoryStr = window.sessionStorage.getItem(SESSION_KEYS.CATEGORY);
    return categoryStr ? JSON.parse(categoryStr) : null;
  },
  getCategories: (): Record<number, CategoryEntity> | null => {
    if (typeof window === 'undefined') return null;
    const categoriesStr = window.sessionStorage.getItem(SESSION_KEYS.CATEGORIES);
    return categoriesStr ? JSON.parse(categoriesStr) : null;
  },
};

/**
 * Category Store
 * 
 * Zustand store for managing category state, including:
 * - Category data (single category, categories list)
 * - Loading states
 * 
 * State is persisted to localStorage for better UX.
 * 
 * @example
 * ```typescript
 * import useCategoryStore from '@/store/category/category-store';
 * 
 * // In a component
 * const { categories, loading, fetchCategories } = useCategoryStore();
 * 
 * // Fetch all categories
 * await fetchCategories();
 * 
 * // Fetch single category by ID
 * await fetchCategories(5);
 * 
 * // Update categories
 * const { setCategories, setCategory } = useCategoryStore();
 * setCategories(categoriesMap);
 * setCategory(singleCategory);
 * ```
 */
const useCategoryStore = create<CategoryState>()(
  persist(
    set => ({
      categories: {},
      categoriesId: [],
      category: null,
      loading: false,
      setCategories: (categories: Record<number, CategoryEntity>) => set({ categories }),
      setCategory: (category: CategoryEntity | null) => set({ category }),
      fetchCategories: async (id?: number) => {
        set({ loading: true });
        try {
          const response = id 
            ? await categoryService.getCategoryById(id)
            : await categoryService.getCategories();
          if (response && response.data) {
            // Handle single category or array of categories
            if (Array.isArray(response.data)) {
              const categoriesMap = response.data.reduce((acc: Record<number, CategoryEntity>, cur: CategoryEntity) => {
                const categoryId = typeof cur.id === 'number' ? cur.id : Number(cur.id);
                acc[categoryId] = cur;
                return acc;
              }, {});
              set({ 
                categories: categoriesMap, 
                categoriesId: response.data.map(({id}) => typeof id === 'number' ? id : Number(id))
              });
            } else {
              // Single category
              const category = response.data as CategoryEntity;
              const categoryId = typeof category.id === 'number' ? category.id : Number(category.id);
              set({ 
                categories: { [categoryId]: category },
                categoriesId: [categoryId]
              });
            }
          }
          return response;
        } catch {
          return null;
        } finally {
          set({ loading: false });
        }
      },
    }),
    {
      name: 'category-storage',
      // Only persist categories
      partialize: state => ({
        categories: state.categories,
        category: state.category,
      }),
    },
  ),
);

export default useCategoryStore;
