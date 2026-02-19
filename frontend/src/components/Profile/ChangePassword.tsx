'use client';

import React, { useState } from 'react';
import { useRouter } from '@/i18n/routing';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  Box,
  Typography,
  Button,
  Paper,
  CircularProgress,
  Snackbar,
  Alert,
} from '@mui/material';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import FormInput from '@/components/Input/Input';
import { sessionStorage } from '@/store/user/session-storage';
import {
  StyledLoadingContainer,
  StyledContainer,
  StyledPaper,
  StyledTitle,
  StyledFormContainer,
  StyledButtonsContainer,
  StyledButton,
  StyledAlert,
} from './ChangePassword/styled';

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string()
    .min(6, 'Password must contain at least 6 characters')
    .max(255, 'Password can contain a maximum of 255 characters')
    .regex(/[A-Za-z]/, 'Password must contain Latin letters')
    .regex(/\d/, 'Password must contain numbers'),
  confirmPassword: z.string().min(1, 'Password confirmation is required'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords must match',
  path: ['confirmPassword'],
});

type ChangePasswordForm = z.infer<typeof changePasswordSchema>;

const ChangePassword = () => {
  const t = useTranslations();
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string;

  const user = sessionStorage.getUser();
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const formProps = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: ChangePasswordForm) => {
    setLoading(true);
    try {
      // TODO: Implement change password API call
      // await authService.changePassword({
      //   currentPassword: data.currentPassword,
      //   newPassword: data.newPassword,
      // });
      setSnackbar({
        open: true,
        message: 'Password changed successfully',
        severity: 'success',
      });
      formProps.reset();
      setTimeout(() => {
        // Router from next-intl automatically adds locale prefix
        router.push('/profile');
      }, 1500);
    } catch (error) {
      setSnackbar({
        open: true,
        message: error instanceof Error ? error.message : t('profile.changePasswordPage.error'),
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  if (!user) {
    return (
      <StyledLoadingContainer>
        <Typography variant="h4" gutterBottom>
          {t('profile.changePasswordPage.signInRequired')}
        </Typography>
        <Button variant="contained" onClick={() => router.push('/signin')}>
          {t('profile.signIn')}
        </Button>
      </StyledLoadingContainer>
    );
  }

  return (
    <StyledContainer>
      <StyledPaper elevation={3}>
        <StyledTitle variant="h4" gutterBottom>
          {t('profile.changePasswordPage.title')}
        </StyledTitle>

        <FormProvider {...formProps}>
          <form onSubmit={formProps.handleSubmit(onSubmit)}>
            <StyledFormContainer>
              <FormInput
                name="currentPassword"
                label={t('profile.changePasswordPage.currentPassword')}
                placeholder={t('profile.changePasswordPage.currentPasswordPlaceholder')}
                type="password"
                aria-label={t('profile.changePasswordPage.currentPassword')}
              />
              <FormInput
                name="newPassword"
                label={t('profile.changePasswordPage.newPassword')}
                placeholder={t('profile.changePasswordPage.newPasswordPlaceholder')}
                type="password"
                aria-label={t('profile.changePasswordPage.newPassword')}
              />
              <FormInput
                name="confirmPassword"
                label={t('profile.changePasswordPage.confirmPassword')}
                placeholder={t('profile.changePasswordPage.confirmPasswordPlaceholder')}
                type="password"
                aria-label={t('profile.changePasswordPage.confirmPassword')}
              />
              <StyledButtonsContainer>
                <StyledButton
                  type="submit"
                  variant="contained"
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={24} /> : t('profile.changePasswordPage.button')}
                </StyledButton>
                <StyledButton
                  variant="outlined"
                  onClick={() => router.push('/profile')}
                >
                  {t('common.cancel')}
                </StyledButton>
              </StyledButtonsContainer>
            </StyledFormContainer>
          </form>
        </FormProvider>
      </StyledPaper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <StyledAlert onClose={handleCloseSnackbar} severity={snackbar.severity}>
          {snackbar.message}
        </StyledAlert>
      </Snackbar>
    </StyledContainer>
  );
};

export default ChangePassword;

