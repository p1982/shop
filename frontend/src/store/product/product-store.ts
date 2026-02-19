import { create } from 'zustand';
import { ProductEntity, ProductSearchResponse, ProductResponse } from '@shop/shared';
import { persist } from 'zustand/middleware';
import productService from '@/api/product-services';

/**
 * Product Store State Interface
 * 
 * Defines the state structure for the product store, including:
 * - Product data (single product, products list, pagination)
 * - Filtering and sorting options
 * - Loading states
 * 
 * @interface ProductState
 */
interface ProductState {
  loading: boolean;
  products: Record<number, ProductEntity>;
  productsId: number[];
  product: ProductEntity | null;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  search: string;
  categoryId: number | null;
  categoryIds: number[];
  priceFrom: number;
  priceTo: number;
  favoritesOnly: boolean;
  setProduct: (product: ProductEntity) => void;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  setTotal: (total: number) => void;
  setTotalPages: (totalPages: number) => void;
  setSortBy: (sortBy: string) => void;
  setSortOrder: (sortOrder: 'asc' | 'desc') => void;
  setSearch: (search: string) => void;
  setCategoryIds: (categoryIds: number[]) => void;
  setPriceFrom: (priceFrom: number) => void;
  setPriceTo: (priceTo: number) => void;
  setFavoritesOnly: (favoritesOnly: boolean) => void;
  fetchProducts: (options?: { params?: Record<string, unknown> }) => Promise<ProductSearchResponse | ProductResponse | null>;
}

const SESSION_KEYS = {
  PRODUCTS: 'products',
} as const;

export const productsStorage = {
  setProducts: (products: Record<number, ProductEntity>) => {
    if (typeof window === 'undefined') return;
    window.sessionStorage.setItem(SESSION_KEYS.PRODUCTS, JSON.stringify(products));
  },
  getProducts: (): Record<number, ProductEntity> | null => {
    if (typeof window === 'undefined') return null;
    const productsStr = window.sessionStorage.getItem(SESSION_KEYS.PRODUCTS);
    return productsStr ? JSON.parse(productsStr) : null;
  },
};

const useProductStore = create<ProductState>()(
  persist(
    set => ({
      products: {},
      productsId: [],
      product: null,
      page: 0,
      limit: 0,
      total: 0,
      totalPages: 0,
      sortBy: 'createdAt',
      sortOrder: 'desc',
      search: '',
      categoryId: null,
      categoryIds: [],
      priceFrom: 0,
      priceTo: 10000,
      favoritesOnly: false,
      loading: false,
      setProduct: (product: ProductEntity) => set({ product }),
      setPage: (page: number) => set({ page }),
      setLimit: (limit: number) => set({ limit }),
      setTotal: (total: number) => set({ total }),
      setTotalPages: (totalPages: number) => set({ totalPages }),
      setSortBy: (sortBy: string) => set({ sortBy }),
      setSortOrder: (sortOrder: 'asc' | 'desc') => set({ sortOrder }),
      setSearch: (search: string) => set({ search }),
      setCategoryIds: (categoryIds: number[]) => set({ categoryIds }),
      setPriceFrom: (priceFrom: number) => set({ priceFrom }),
      setPriceTo: (priceTo: number) => set({ priceTo }),
      setFavoritesOnly: (favoritesOnly: boolean) => set({ favoritesOnly }),
      fetchProducts: async (options?: { params?: Record<string, unknown> }) => {
        set({ loading: true });
        try {
          const response = await productService.getProducts(options);
          if (response && response.data) {
            // Check if response is paginated (has 'data' property with array)
            if ('data' in response.data && Array.isArray((response.data as { data: ProductEntity[] }).data)) {
              const paginatedData = response.data as { 
                data: ProductEntity[]; 
                total: number; 
                page: number; 
                limit: number; 
                totalPages: number;
              };
              set({ 
                products: paginatedData.data.reduce((acc: Record<number, ProductEntity>, cur: ProductEntity) => {
                  const productId = typeof cur.id === 'number' ? cur.id : Number(cur.id);
                  acc[productId] = cur;
                  return acc;
                }, {}),
                productsId: paginatedData.data.map(({id}) => typeof id === 'number' ? id : Number(id)),
                page: paginatedData.page ?? 0,
                limit: paginatedData.limit ?? 0,
                total: paginatedData.total ?? 0,
                totalPages: paginatedData.totalPages ?? 0,
                // Update search and categoryId from options if provided
                search: (options?.params?.search as string) || '',
                categoryId: typeof options?.params?.categoryId === 'number' ? options.params.categoryId : null,
              });
            } else if (Array.isArray(response.data)) {
              // ProductsResponse - array of products
              const productsArray = response.data as ProductEntity[];
              set({ 
                products: productsArray.reduce((acc: Record<number, ProductEntity>, cur: ProductEntity) => {
                  const productId = typeof cur.id === 'number' ? cur.id : Number(cur.id);
                  acc[productId] = cur;
                  return acc;
                }, {}),
                productsId: productsArray.map(({id}) => typeof id === 'number' ? id : Number(id)),
              });
            } else {
              // ProductResponse - single product (shouldn't happen for getProducts, but handle it)
              const product = response.data as ProductEntity;
              const productId = typeof product.id === 'number' ? product.id : Number(product.id);
              set({ 
                products: { [productId]: product },
                productsId: [productId],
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
      name: 'product-storage',
      // Only persist products and filters
      partialize: state => ({
        products: state.products,
        productsId: state.productsId,
        sortBy: state.sortBy,
        sortOrder: state.sortOrder,
        search: state.search,
        categoryId: state.categoryId,
        categoryIds: state.categoryIds,
        priceFrom: state.priceFrom,
        priceTo: state.priceTo,
        favoritesOnly: state.favoritesOnly,
      }),
    },
  ),
);

export default useProductStore;
