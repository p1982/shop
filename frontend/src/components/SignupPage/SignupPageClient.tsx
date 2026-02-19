'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import {
  StyledBox,
  StyledLinkSignin,
  StyledSection,
} from '@/app/[locale]/signup/styled';
import MainContent from '@/components/Main/MainComponent';
import ReturnComponent from '@/components/Return/ReturnComponent';
import Signup from '@/components/Signup/Signup';
import { StyledTypography, StyledBtnWrapper } from '@/components/common/styled';

/**
 * Signup Page Client Component
 * 
 * Contains all client-side logic for the signup page.
 * 
 * @component
 */
export default function SignupPageClient() {
  const t = useTranslations('auth.signup');

  return (
    <MainContent>
      <ReturnComponent />
      <StyledBox>
        <StyledSection>
          <Signup />
          <StyledBtnWrapper>
            <StyledTypography>
              <StyledLinkSignin href="/signin" underline="none">
                {t('haveAccount')}
              </StyledLinkSignin>
            </StyledTypography>
          </StyledBtnWrapper>
        </StyledSection>
      </StyledBox>
    </MainContent>
  );
}
