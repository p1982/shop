'use client';

/**
 * Reset Password Page Client Component
 * 
 * Client-side page component for resetting password.
 * Contains all client-side logic and UI.
 * 
 * @component
 */
import React from 'react';
import MainContent from '@/components/Main/MainComponent';
import Header from '@/components/Header/Header';
import ReturnComponent from '@/components/Return/ReturnComponent';
import ResetPassword from '@/components/ResetPassword/ResetPassword';
import { StyledPageContainer } from '@/components/common/styled';

const ResetPasswordPageClient = () => {
  return (
    <MainContent>
      <StyledPageContainer>
        <Header />
        <ReturnComponent />
        <ResetPassword />
      </StyledPageContainer>
    </MainContent>
  );
};

export default ResetPasswordPageClient;
