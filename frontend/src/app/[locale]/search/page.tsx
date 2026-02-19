/**
 * Search Page - Server Component
 * 
 * Server-side page component for search results.
 * Delegates rendering to SearchPageClient component.
 * 
 * @component
 */
import React, { Suspense } from 'react';
import { CircularProgress } from '@mui/material';
import MainContent from '@/components/Main/MainComponent';
import SearchPageClient from '@/components/SearchPage/SearchPageClient';
import { StyledLoadingContainer } from './styled';

export default function SearchPage() {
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
      <SearchPageClient />
    </Suspense>
  );
}
