'use client';

/**
 * Forgot Password Page Client Component
 * 
 * Client-side page component for forgot password.
 * Contains all client-side logic and UI.
 * 
 * @component
 */
import React from 'react';
import MainContent from '@/components/Main/MainComponent';
import Header from '@/components/Header/Header';
import ReturnComponent from '@/components/Return/ReturnComponent';
import ForgotPassword from '@/components/ForgotPassword/ForgotPassword';
import { StyledPageContainer } from '@/components/common/styled';

const ForgotPasswordPageClient = () => {
  return (
    <MainContent>
      <StyledPageContainer>
        <Header />
        <ReturnComponent />
        <ForgotPassword />
      </StyledPageContainer>
    </MainContent>
  );
};

export default ForgotPasswordPageClient;
