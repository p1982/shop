'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/i18n/routing';
import { Typography, CircularProgress } from '@mui/material';
import { useTranslations } from 'next-intl';
import MainContent from '@/components/Main/MainComponent';
import Header from '@/components/Header/Header';
import ProductGrid from '@/components/ProductGrid/ProductGrid';
import ProductFilter, { FilterState } from '@/components/ProductFilter/ProductFilter';
import ReturnComponent from '@/components/Return/ReturnComponent';
import useProductStore from '@/store/product/product-store';
import { ProductEntity } from '@shop/shared';
import favoriteService from '@/api/favorite-service';
import { SectionContainer, SectionTitle } from '@/components/LatestProductsSection/styled';
import { generateSlug } from '@/utils/generateSlug';
import {
  StyledLoadingContainer,
  StyledPageContainer,
  StyledErrorContainer,
  StyledContentContainer,
  StyledResultsTypography,
  StyledProductsLoadingContainer,
  StyledEmptyTypography,
} from './styled';

/**
 * Search Page Client Component
 * 
 * Contains all client-side logic for the search page.
 * 
 * @component
 */
export default function SearchPageClient() {
  const t = useTranslations('search');
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q') || '';

  const { 
    products, 
    productsId, 
    fetchProducts, 
    loading: productsLoading,
    total,
    page,
    totalPages,
    setPage,
    setCategoryIds,
    setPriceFrom,
    setPriceTo,
    setSortBy,
    setSortOrder,
    setFavoritesOnly,
  } = useProductStore();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    const loadSearchResults = async () => {
      if (!query || query.trim() === '') {
        setError('Search query is required');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Reset to page 1 when search query changes
        setCurrentPage(1);
        setPage(0);

        // Fetch products with search query (9 products per page)
        await fetchProducts({
          params: {
            search: query.trim(),
            page: 1,
            limit: 9,
          },
        });
      } catch (err) {
        console.error('Error loading search results:', err);
        setError('Failed to load search results');
      } finally {
        setLoading(false);
      }
    };

    loadSearchResults();
  }, [query, fetchProducts, setPage]);

  // Load favorites on mount
  // Note: Favorites endpoint is not yet implemented in API Gateway
  // This will silently fail until the endpoint is available
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const response = await favoriteService.getFavorites();
        if (response?.data) {
          const favorites = Array.isArray(response.data) ? response.data : [];
          const favoriteIdsSet = new Set<number>(
            favorites
              .map((fav: any) => {
                const id = fav.productId || fav.id;
                return typeof id === 'number' ? id : Number(id);
              })
              .filter((id: number) => !isNaN(id))
          );
          setFavoriteIds(favoriteIdsSet);
        }
      } catch (error: any) {
        // Silently handle 404 errors (endpoint not implemented yet)
        // Only log non-404 errors for debugging
        if (error?.response?.status !== 404) {
          console.error('Error loading favorites:', error);
        }
      }
    };
    loadFavorites();
  }, []);

  const handleFilterChange = async (filterState: FilterState) => {
    setCategoryIds(filterState.categoryIds);
    setPriceFrom(filterState.priceFrom);
    setPriceTo(filterState.priceTo);
    setSortBy(filterState.sortBy);
    setSortOrder(filterState.sortOrder);
    setFavoritesOnly(filterState.favoritesOnly);

    // Use first category ID if multiple selected (backend supports only one)
    const categoryId = filterState.categoryIds.length > 0 ? filterState.categoryIds[0] : undefined;

    setCurrentPage(1);
    setPage(0);

    await fetchProducts({
      params: {
        search: query.trim(),
        categoryId: categoryId,
        page: 1,
        limit: 9,
        sortBy: filterState.sortBy,
        sortOrder: filterState.sortOrder,
      },
    });
  };

  const handlePageChange = async (event: React.ChangeEvent<unknown>, value: number) => {
    setCurrentPage(value);
    setPage(value - 1); // Store uses 0-based index, but pagination uses 1-based
    if (query) {
      await fetchProducts({
        params: {
          search: query.trim(),
          page: value,
          limit: 9,
        },
      });
      // Scroll to top when page changes
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSearch = (searchQuery: string) => {
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleProfileClick = () => {
    router.push('/profile');
  };

  const handleProductClick = (product: ProductEntity) => {
    if (!product.title) {
      console.error('Product title is missing');
      return;
    }

    const slug = generateSlug(product.title);
    const encodedProductName = encodeURIComponent(product.title);
    const queryParams = new URLSearchParams({
      product: encodedProductName,
    });
    router.push(`/product/${slug}?${queryParams.toString()}`);
  };

  // Apply client-side filters (favorites, price range)
  const searchProducts = productsId
    .map(id => products[id])
    .filter(Boolean)
    .filter((product) => {
      // Apply price filter if set
      const { priceFrom, priceTo, favoritesOnly } = useProductStore.getState();
      if (priceFrom > 0 && product.price < priceFrom) return false;
      if (priceTo < 10000 && product.price > priceTo) return false;
      
      // Apply favorites filter if set
      if (favoritesOnly && !favoriteIds.has(typeof product.id === 'number' ? product.id : Number(product.id))) {
        return false;
      }
      
      return true;
    }) as ProductEntity[];

  if (loading) {
    return (
      <MainContent>
        <StyledLoadingContainer>
          <CircularProgress />
        </StyledLoadingContainer>
      </MainContent>
    );
  }

  if (error) {
    return (
      <MainContent>
        <StyledPageContainer>
          <Header onSearch={handleSearch} onProfileClick={handleProfileClick} />
          <StyledErrorContainer>
            <ReturnComponent />
            <Typography variant="h4" color="error" gutterBottom>
              {error}
            </Typography>
            <Typography variant="body1">
              {t('tryAgain')}
            </Typography>
          </StyledErrorContainer>
        </StyledPageContainer>
      </MainContent>
    );
  }

  return (
    <MainContent>
      <StyledPageContainer>
        <Header onSearch={handleSearch} onProfileClick={handleProfileClick} />
        <StyledContentContainer>
          <ReturnComponent />
          <ProductFilter
            onFilterChange={handleFilterChange}
            initialFilters={{
              categoryIds: [],
              priceFrom: 0,
              priceTo: 10000,
              sortBy: 'createdAt',
              sortOrder: 'desc',
              favoritesOnly: false,
            }}
          />
          <SectionContainer>
            <SectionTitle variant="h2">
              {t('searchResults')} &quot;{query}&quot;
            </SectionTitle>
            {total > 0 && (
              <StyledResultsTypography variant="body2" color="text.secondary">
                {t('found', { total })}
              </StyledResultsTypography>
            )}
            {productsLoading ? (
              <StyledProductsLoadingContainer>
                <CircularProgress />
              </StyledProductsLoadingContainer>
            ) : searchProducts.length > 0 ? (
              <ProductGrid
                products={searchProducts}
                onProductClick={handleProductClick}
                page={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                loading={productsLoading}
              />
            ) : (
              <StyledEmptyTypography variant="body1">
                {t('noProductsFound', { query })}
              </StyledEmptyTypography>
            )}
          </SectionContainer>
        </StyledContentContainer>
      </StyledPageContainer>
    </MainContent>
  );
}
