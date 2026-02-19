'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useParams } from 'next/navigation';
import { useRouter } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { Button, CircularProgress } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import authService from '@/api/auth-service';
import {
  StyledContainer,
  StyledLoadingContainer,
  StyledBackButton,
  StyledPaper,
  StyledTitle,
  StyledDescription,
  StyledPasswordTextField,
  StyledConfirmTextField,
  StyledSubmitButton,
  StyledSnackbar,
  StyledAlert,
  StyledLoadingText,
} from './styled';

const ResetPasswordContent = () => {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const locale = params.locale as string;
  const t = useTranslations('resetPassword');

  const [resetToken, setResetToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setSnackbar({
        open: true,
        message: t('invalidToken'),
        severity: 'error',
      });
      setTimeout(() => {
        // Router from next-intl automatically adds locale prefix
        router.push('/signin');
      }, 2000);
    } else {
      setResetToken(token);
    }
  }, [searchParams, router, locale, t]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setSnackbar({
        open: true,
        message: t('passwordsNotMatch'),
        severity: 'error',
      });
      return;
    }

    if (newPassword.length < 8) {
      setSnackbar({
        open: true,
        message: t('passwordTooShort'),
        severity: 'error',
      });
      return;
    }

    if (!resetToken) {
      return;
    }

    setLoading(true);

    try {
      await authService.resetPassword(resetToken, newPassword);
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

  if (!resetToken) {
    return (
      <StyledLoadingContainer>
        <CircularProgress />
      </StyledLoadingContainer>
    );
  }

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
          <StyledPasswordTextField
            fullWidth
            label={t('newPassword')}
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            disabled={loading}
            helperText={t('passwordHint')}
          />

          <StyledConfirmTextField
            fullWidth
            label={t('confirmPassword')}
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            disabled={loading}
          />

          <StyledSubmitButton
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            size="large"
            disabled={loading || !newPassword || !confirmPassword}
            startIcon={loading ? <CircularProgress size={20} /> : null}
          >
            {loading ? t('resetting') : t('resetPassword')}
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

const ResetPassword = () => {
  const t = useTranslations('common');
  return (
    <Suspense fallback={
      <StyledLoadingContainer>
        <CircularProgress />
        <StyledLoadingText>{t('loading')}</StyledLoadingText>
      </StyledLoadingContainer>
    }>
      <ResetPasswordContent />
    </Suspense>
  );
};

export default ResetPassword;

