'use client';

/**
 * Profile Page Client Component
 * 
 * Client-side page component for user profile.
 * Contains all client-side logic and UI.
 * 
 * @component
 */
import React from 'react';
import MainContent from '@/components/Main/MainComponent';
import Header from '@/components/Header/Header';
import ReturnComponent from '@/components/Return/ReturnComponent';
import Profile from '@/components/Profile/Profile';
import { StyledPageContainer } from '@/components/common/styled';

const ProfilePageClient = () => {
  return (
    <MainContent>
      <StyledPageContainer>
        <Header />
        <ReturnComponent />
        <Profile />
      </StyledPageContainer>
    </MainContent>
  );
};

export default ProfilePageClient;
