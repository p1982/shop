'use client';

/**
 * Change Password Page Client Component
 * 
 * Client-side page component for changing password.
 * Contains all client-side logic and UI.
 * 
 * @component
 */
import React from 'react';
import MainContent from '@/components/Main/MainComponent';
import Header from '@/components/Header/Header';
import ReturnComponent from '@/components/Return/ReturnComponent';
import ChangePassword from '@/components/Profile/ChangePassword';
import { StyledPageContainer } from '@/components/common/styled';

const ChangePasswordPageClient = () => {
  return (
    <MainContent>
      <StyledPageContainer>
        <Header />
        <ReturnComponent />
        <ChangePassword />
      </StyledPageContainer>
    </MainContent>
  );
};

export default ChangePasswordPageClient;
