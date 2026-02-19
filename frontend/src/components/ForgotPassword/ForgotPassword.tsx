'use client';

import React, { useState } from 'react';
import { useRouter } from '@/i18n/routing';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Typography, Button, TextField, CircularProgress } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import authService from '@/api/auth-service';
import {
  StyledContainer,
  StyledBackButton,
  StyledPaper,
  StyledTitle,
  StyledDescription,
  StyledTextField,
  StyledSubmitButton,
  StyledSnackbar,
  StyledAlert,
} from './styled';

const ForgotPassword = () => {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string;
  const t = useTranslations('forgotPassword');

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await authService.forgotPassword(email);
      setSnackbar({
        open: true,
        message: t('success'),
        severity: 'success',
      });
      setTimeout(() => {
        // Router from next-intl automatically adds locale prefix
        router.push('/signin');
      }, 2000);
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error?.response?.data?.error?.message || t('error'),
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <StyledContainer>
      <StyledBackButton
        startIcon={<ArrowBackIcon />}
        onClick={() => router.push('/signin')}
      >
        {t('back')}
      </StyledBackButton>

      <StyledPaper elevation={3}>
        <StyledTitle variant="h4" gutterBottom>
          {t('title')}
        </StyledTitle>
        <StyledDescription variant="body1" color="text.secondary">
          {t('description')}
        </StyledDescription>

        <form onSubmit={handleSubmit}>
          <StyledTextField
            fullWidth
            label={t('email')}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
          />

          <StyledSubmitButton
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            size="large"
            disabled={loading || !email}
            startIcon={loading ? <CircularProgress size={20} /> : null}
          >
            {loading ? t('sending') : t('sendResetLink')}
          </StyledSubmitButton>
        </form>
      </StyledPaper>

      <StyledSnackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <StyledAlert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
        >
          {snackbar.message}
        </StyledAlert>
      </StyledSnackbar>
    </StyledContainer>
  );
};

export default ForgotPassword;

