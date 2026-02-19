/**
 * Category Page - Server Component
 * 
 * Server-side page component for category pages.
 * Delegates rendering to CategoryPageClient component.
 * 
 * @component
 */
import React, { Suspense } from 'react';
import { CircularProgress } from '@mui/material';
import MainContent from '@/components/Main/MainComponent';
import CategoryPageClient from '@/components/CategoryPage/CategoryPageClient';
import { StyledLoadingContainer } from './styled';

export default function CategoryPage() {
  return (
    <Suspense
      fallback={
        <MainContent>
          <StyledLoadingContainer>
            <CircularProgress />
          </StyledLoadingContainer>
        </MainContent>
      }
    >
      <CategoryPageClient />
    </Suspense>
  );
}
