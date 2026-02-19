'use client';

/**
 * Email Confirmation Page Client Component
 * 
 * Client-side page component for email confirmation.
 * Contains all client-side logic and UI.
 * 
 * @component
 */
import React from 'react';
import MainContent from '@/components/Main/MainComponent';
import { StyledBox, StyledSection } from '@/app/[locale]/confirm-email/styled';
import ReturnComponent from '@/components/Return/ReturnComponent';
import EmailConfirmation from '@/components/EmailConfirmation/EmailConfirmation';

const EmailConfirmationPageClient = () => {
  return (
    <MainContent>
      <StyledBox>
        <StyledSection>
          <ReturnComponent />
          <EmailConfirmation />
        </StyledSection>
      </StyledBox>
    </MainContent>
  );
};

export default EmailConfirmationPageClient;
