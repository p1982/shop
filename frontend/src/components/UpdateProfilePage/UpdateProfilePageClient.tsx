'use client';

/**
 * Update Profile Page Client Component
 * 
 * Client-side page component for updating user profile.
 * Contains all client-side logic and UI.
 * 
 * @component
 */
import React from 'react';
import MainContent from '@/components/Main/MainComponent';
import Header from '@/components/Header/Header';
import ReturnComponent from '@/components/Return/ReturnComponent';
import UpdateProfile from '@/components/Profile/UpdateProfile';
import { StyledPageContainer } from '@/components/common/styled';

const UpdateProfilePageClient = () => {
  return (
    <MainContent>
      <StyledPageContainer>
        <Header />
        <ReturnComponent />
        <UpdateProfile />
      </StyledPageContainer>
    </MainContent>
  );
};

export default UpdateProfilePageClient;
