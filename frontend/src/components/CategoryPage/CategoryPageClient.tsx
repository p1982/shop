'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useRouter } from '@/i18n/routing';
import { Typography, CircularProgress, Box } from '@mui/material';
import { useTranslations } from 'next-intl';
import MainContent from '@/components/Main/MainComponent';
import Header from '@/components/Header/Header';
import ProductGrid from '@/components/ProductGrid/ProductGrid';
import ProductFilter, { FilterState } from '@/components/ProductFilter/ProductFilter';
import ReturnComponent from '@/components/Return/ReturnComponent';
import useCategoryStore from '@/store/category/category-store';
import useProductStore from '@/store/product/product-store';
import { CategoryEntity, ProductEntity } from '@shop/shared';
import categoryService from '@/api/category-services';
import { SectionContainer, SectionTitle } from '@/components/LatestProductsSection/styled';
import { generateSlug } from '@/utils/generateSlug';
import {
  StyledLoadingContainer,
  StyledErrorContainer,
  StyledPageContainer,
  StyledContentContainer,
  StyledProductsLoadingContainer,
  StyledEmptyTypography,
  StyledFiltersAndProductsContainer,
  StyledFilterContainer,
  StyledProductsContainer,
} from './styled';

/**
 * Category Page Client Component
 * 
 * Contains all client-side logic for the category page.
 * 
 * @component
 */
export default function CategoryPageClient() {
  const t = useTranslations('category');
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const slug = params.slug as string;
  const categoryName = searchParams.get('name');

  const { category, setCategory, fetchCategories } = useCategoryStore();
  const { 
    products, 
    productsId, 
    fetchProducts, 
    loading: productsLoading,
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

  useEffect(() => {
    const loadCategoryData = async () => {
      if (!categoryName) {
        setError(t('categoryNameRequired'));
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Fetch all categories and find by name
        // Note: API doesn't have endpoint for searching by name, so we fetch all and filter
        const categoryResponse = await categoryService.getCategories();

        if (categoryResponse?.data) {
          let foundCategory: CategoryEntity | null = null;

          // Handle array response - find category by exact title match
          if (Array.isArray(categoryResponse.data)) {
            foundCategory = categoryResponse.data.find(
              (cat: CategoryEntity) => cat.title === categoryName
            ) || null;
          } else {
            // Single category response
            const singleCategory = categoryResponse.data as CategoryEntity;
            foundCategory = singleCategory.title === categoryName ? singleCategory : null;
          }

          if (!foundCategory) {
            setError('Category not found');
            setLoading(false);
            return;
          }

          setCategory(foundCategory);

          // Reset to page 1 when category changes
          setCurrentPage(1);

          // Fetch products for this category with pagination (9 products per page)
          const categoryId = typeof foundCategory.id === 'number' 
            ? foundCategory.id 
            : Number(foundCategory.id);
          
          await fetchProducts({
            params: {
              categoryId: categoryId,
              page: 1,
              limit: 9,
            },
          });
        } else {
          setError(t('categoryNotFound'));
        }
      } catch (err) {
        console.error('Error loading category:', err);
        setError(t('failedToLoadCategory'));
      } finally {
        setLoading(false);
      }
    };

    loadCategoryData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryName]);

  const handleFilterChange = useCallback(async (filterState: FilterState) => {
    setCategoryIds(filterState.categoryIds);
    setPriceFrom(filterState.priceFrom);
    setPriceTo(filterState.priceTo);
    setSortBy(filterState.sortBy);
    setSortOrder(filterState.sortOrder);
    setFavoritesOnly(filterState.favoritesOnly);

    // Use first category ID if multiple selected (backend supports only one)
    const selectedCategoryId = filterState.categoryIds.length > 0 
      ? filterState.categoryIds[0] 
      : (category?.id ? (typeof category.id === 'number' ? category.id : Number(category.id)) : undefined);

    setCurrentPage(1);
    setPage(0);

    await fetchProducts({
      params: {
        categoryId: selectedCategoryId,
        page: 1,
        limit: 9,
        sortBy: filterState.sortBy,
        sortOrder: filterState.sortOrder,
        // Note: priceFrom and priceTo need backend support
      },
    });
  }, [category?.id, setCategoryIds, setPriceFrom, setPriceTo, setSortBy, setSortOrder, setFavoritesOnly, setPage, fetchProducts]);

  const handlePageChange = async (event: React.ChangeEvent<unknown>, value: number) => {
    setCurrentPage(value);
    setPage(value - 1); // Store uses 0-based index, but pagination uses 1-based
    if (category) {
      await fetchProducts({
        params: {
          categoryId: category.id,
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
    // Router from next-intl automatically adds locale prefix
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
    if (categoryName) {
      queryParams.set('category', encodeURIComponent(categoryName));
    }
    // Router from next-intl automatically adds locale prefix
    router.push(`/product/${slug}?${queryParams.toString()}`);
  };

  // Apply client-side filters (price range)
  const categoryProducts = productsId
    .map(id => products[id])
    .filter(Boolean)
    .filter((product) => {
      // Apply price filter if set
      const { priceFrom, priceTo } = useProductStore.getState();
      if (priceFrom > 0 && product.price < priceFrom) return false;
      if (priceTo < 10000 && product.price > priceTo) return false;
      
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

  if (error || !category) {
    return (
      <MainContent>
        <StyledErrorContainer>
          <ReturnComponent />
          <Typography variant="h4" color="error" gutterBottom>
            {error || t('categoryNotFound')}
          </Typography>
          <Typography variant="body1">
            {t('categoryNotFoundDescription')}
          </Typography>
        </StyledErrorContainer>
      </MainContent>
    );
  }

  return (
    <MainContent>
      <StyledPageContainer>
        <Header onSearch={handleSearch} onProfileClick={handleProfileClick} />
        <StyledContentContainer>
          <ReturnComponent />
          <StyledFiltersAndProductsContainer>
            <StyledFilterContainer>
              <ProductFilter
                onFilterChange={handleFilterChange}
                initialFilters={{
                  categoryIds: category ? [typeof category.id === 'number' ? category.id : Number(category.id)] : [],
                  priceFrom: 0,
                  priceTo: 10000,
                  sortBy: 'createdAt',
                  sortOrder: 'desc',
                  favoritesOnly: false,
                }}
              />
            </StyledFilterContainer>
            <StyledProductsContainer>
              <SectionContainer>
                <SectionTitle variant="h2">{category.title}</SectionTitle>
                {productsLoading ? (
                  <StyledProductsLoadingContainer>
                    <CircularProgress />
                  </StyledProductsLoadingContainer>
                ) : categoryProducts.length > 0 ? (
                  <ProductGrid
                    products={categoryProducts}
                    onProductClick={handleProductClick}
                    page={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                    loading={productsLoading}
                  />
                ) : (
                  <StyledEmptyTypography variant="body1">
                    {t('noProductsInCategory')}
                  </StyledEmptyTypography>
                )}
              </SectionContainer>
            </StyledProductsContainer>
          </StyledFiltersAndProductsContainer>
        </StyledContentContainer>
      </StyledPageContainer>
    </MainContent>
  );
}
