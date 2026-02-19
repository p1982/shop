'use client';

/**
 * HomePage Client Component
 * 
 * Contains all client-side logic including:
 * - OAuth callback handling
 * - Event handlers (search, profile, category, product clicks)
 * - Client-side interactions
 * 
 * @component
 */

import React, { useEffect, Suspense } from 'react';
import { CircularProgress, Box } from '@mui/material';
import { useSearchParams } from 'next/navigation';
import { toast } from 'react-toastify';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { useParams } from 'next/navigation';
import { CategoryEntity, ProductEntity } from '@shop/shared';
import { generateSlug } from '@/utils/generateSlug';
import categoryService from '@/api/category-services';
import { sessionStorage } from '@/store/user/session-storage';
import authService from '@/api/auth-service';
import Header from '@/components/Header/Header';
import CategoriesSection from '@/components/CategoriesSection/CategoriesSection';
import LatestProductsSection from '@/components/LatestProductsSection/LatestProductsSection';
import MainContent from '@/components/Main/MainComponent';
import { StyledPageContainer } from '@/components/common/styled';
import { SectionContainer, SectionTitle, StyledLoadingContainer } from '@/components/LatestProductsSection/styled';

interface HomePageClientProps {
  initialCategories: CategoryEntity[];
  initialLatestProducts: ProductEntity[];
}

export default function HomePageClient({
  initialCategories,
  initialLatestProducts,
}: HomePageClientProps) {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const locale = params.locale as string;
  const t = useTranslations();

  // Handle OAuth callback redirects
  useEffect(() => {
    const oauthStatus = searchParams.get('oauth');
    const provider = searchParams.get('provider');

    if (oauthStatus === 'success' && provider) {
      // OAuth authentication successful
      // Tokens are already set in HTTP-only cookies by backend
      // Fetch user profile to update session storage
      authService
        .getProfile()
        .then((response) => {
          if (response?.data) {
            sessionStorage.setUser(response.data);
            toast.success(
              t('auth.oauth.success', {
                defaultValue: `Успішна авторизація через ${provider}`,
                provider,
              }),
            );
            // Clear OAuth query parameters from URL
            router.replace('/');
          }
        })
        .catch(() => {
          toast.error(
            t('auth.oauth.error', {
              defaultValue: 'Помилка отримання профілю',
            }),
          );
        });
    } else if (oauthStatus === 'error' && provider) {
      // OAuth authentication failed
      toast.error(
        t('auth.oauth.failed', {
          defaultValue: `Помилка авторизації через ${provider}`,
          provider,
        }),
      );
      // Clear error query parameters from URL
      router.replace('/');
    }
  }, [searchParams, router, t]);

  const handleSearch = (query: string) => {
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleProfileClick = () => {
    // Router from next-intl automatically adds locale prefix
    router.push('/profile');
  };

  const handleCategoryClick = (category: CategoryEntity) => {
    if (!category.title) {
      console.error('Category title is missing');
      return;
    }

    const slug = generateSlug(category.title);
    const categoryName = encodeURIComponent(category.title);
    // Router from next-intl automatically adds locale prefix
    router.push(`/category/${slug}?name=${categoryName}`);
  };

  const handleProductClick = async (product: ProductEntity) => {
    if (!product.title) {
      console.error('Product title is missing');
      return;
    }

    // Fetch category for the product
    let categoryName = '';
    if (product.categoryId) {
      try {
        // Note: getCategoryById is not implemented in backend, so we fetch all and filter
        const categoryResponse = await categoryService.getCategories();
        if (categoryResponse?.data) {
          const categories = Array.isArray(categoryResponse.data) 
            ? categoryResponse.data 
            : [categoryResponse.data];
          const categoryId = typeof product.categoryId === 'number' 
            ? product.categoryId 
            : Number(product.categoryId);
          const cat = categories.find(
            (c) => (typeof c.id === 'number' ? c.id : Number(c.id)) === categoryId
          );
          categoryName = cat?.title || '';
        }
      } catch (error) {
        console.error('Error fetching category:', error);
      }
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

  return (
    <MainContent>
      <StyledPageContainer>
        <Header onSearch={handleSearch} onProfileClick={handleProfileClick} />
        <CategoriesSection 
          onCategoryClick={handleCategoryClick}
          initialCategories={initialCategories}
        />
        <Suspense
          fallback={
            <SectionContainer>
              <SectionTitle variant="h2">{t('home.latestProducts')}</SectionTitle>
              <StyledLoadingContainer>
                <CircularProgress />
              </StyledLoadingContainer>
            </SectionContainer>
          }
        >
          <LatestProductsSection 
            onProductClick={handleProductClick}
            initialProducts={initialLatestProducts}
          />
        </Suspense>
      </StyledPageContainer>
    </MainContent>
  );
}
