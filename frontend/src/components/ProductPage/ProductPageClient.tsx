'use client';

/**
 * Product Page Client Component
 * 
 * Client-side page component for product detail page.
 * Contains all client-side logic and UI.
 * 
 * @component
 */
import React, { Suspense } from 'react';
import { CircularProgress } from '@mui/material';
import MainContent from '@/components/Main/MainComponent';
import ProductDetail from '@/components/ProductDetail/ProductDetail';
import { StyledLoadingContainer } from './styled';

const ProductPageClient = () => {
  return (
    <MainContent>
      <Suspense
        fallback={
          <StyledLoadingContainer>
            <CircularProgress />
          </StyledLoadingContainer>
        }
      >
        <ProductDetail />
      </Suspense>
    </MainContent>
  );
};

export default ProductPageClient;
