'use client';

/**
 * OAuth Buttons Component
 * 
 * Provides Google and Facebook authentication buttons.
 * Clicking a button redirects the user to the OAuth provider's consent screen.
 * 
 * @component
 * @example
 * ```tsx
 * <OAuthButtons />
 * ```
 */

import React from 'react';
import { Typography } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import FacebookIcon from '@mui/icons-material/Facebook';
import { useTranslations } from 'next-intl';
import {
  OAuthContainer,
  GoogleButton,
  FacebookButton,
  DividerContainer,
  StyledDivider,
} from './styled';

interface OAuthButtonsProps {
  /** Optional callback when OAuth is initiated */
  onOAuthStart?: (provider: 'google' | 'facebook') => void;
}

const OAuthButtons: React.FC<OAuthButtonsProps> = ({ onOAuthStart }) => {
  const t = useTranslations();

  /**
   * Initiates Google OAuth flow
   * 
   * Redirects user to Google OAuth consent screen via API Gateway.
   */
  const handleGoogleAuth = () => {
    onOAuthStart?.('google');
    // Redirect to API Gateway OAuth endpoint
    const apiUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:4200/api';
    window.location.href = `${apiUrl}/auth/google`;
  };

  /**
   * Initiates Facebook OAuth flow
   * 
   * Redirects user to Facebook OAuth consent screen via API Gateway.
   */
  const handleFacebookAuth = () => {
    onOAuthStart?.('facebook');
    // Redirect to API Gateway OAuth endpoint
    const apiUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:4200/api';
    window.location.href = `${apiUrl}/auth/facebook`;
  };

  return (
    <OAuthContainer>
      <DividerContainer>
        <StyledDivider />
        <Typography variant="body2" color="text.secondary">
          {t('auth.oauth.divider', { defaultValue: 'або' })}
        </Typography>
        <StyledDivider />
      </DividerContainer>

      <GoogleButton
        variant="outlined"
        startIcon={<GoogleIcon />}
        onClick={handleGoogleAuth}
        fullWidth
      >
        {t('auth.oauth.google', { defaultValue: 'Увійти через Google' })}
      </GoogleButton>

      <FacebookButton
        variant="contained"
        startIcon={<FacebookIcon />}
        onClick={handleFacebookAuth}
        fullWidth
      >
        {t('auth.oauth.facebook', { defaultValue: 'Увійти через Facebook' })}
      </FacebookButton>
    </OAuthContainer>
  );
};

export default OAuthButtons;

