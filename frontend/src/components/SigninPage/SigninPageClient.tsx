'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import MainContent from '@/components/Main/MainComponent';
import {
  StyledBox,
  StyledDiv,
  StyledLinkSignin,
  StyledSection,
} from '@/app/[locale]/signin/styled';
import Signin from '@/components/Signin/Signin';
import ReturnComponent from '@/components/Return/ReturnComponent';
import {
  StyledTypography,
  StyledBtnWrapper,
} from '@/components/common/styled';

/**
 * Signin Page Client Component
 * 
 * Contains all client-side logic for the signin page.
 * 
 * @component
 */
export default function SigninPageClient() {
  const t = useTranslations('auth.signin');

  return (
    <MainContent>
      <ReturnComponent />
      <StyledBox>
        <StyledSection>
          <StyledDiv>
            <Signin />
            <StyledBtnWrapper>
              <StyledTypography>
                <StyledLinkSignin href="/signup" underline="none">
                  {t('noAccount')}
                </StyledLinkSignin>
              </StyledTypography>
            </StyledBtnWrapper>
          </StyledDiv>
        </StyledSection>
      </StyledBox>
    </MainContent>
  );
}
