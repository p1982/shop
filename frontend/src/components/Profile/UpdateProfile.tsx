'use client';

import React, { useState } from 'react';
import { useRouter } from '@/i18n/routing';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  Box,
  Typography,
  Button,
  TextField,
  Avatar,
  Paper,
  CircularProgress,
  Snackbar,
  Alert,
} from '@mui/material';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import { useForm, FormProvider } from 'react-hook-form';
import FormInput from '@/components/Input/Input';
import { sessionStorage } from '@/store/user/session-storage';
import useUserStore from '@/store/user/user-store';
import authService from '@/api/auth-service';
import {
  StyledLoadingContainer,
  StyledContainer,
  StyledPaper,
  StyledTitle,
  StyledAvatarContainer,
  StyledAvatar,
  StyledUploadButton,
  StyledFormContainer,
  StyledButtonsContainer,
  StyledButton,
  StyledAlert,
} from './UpdateProfile/styled';

const UpdateProfile = () => {
  const t = useTranslations();
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string;
  const { logout } = useUserStore();

  const user = sessionStorage.getUser();
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const formProps = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
    },
  });

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: { name: string; email: string }) => {
    setLoading(true);
    try {
      const updateData: { name?: string; email?: string; photoUrl?: string } = {
        name: data.name,
        email: data.email,
      };
      
      // If photo was uploaded, include photoUrl
      if (photoPreview) {
        updateData.photoUrl = photoPreview;
      }

      const response = await authService.updateProfile(updateData);
      
      // Update user in session storage
      if (response?.data) {
        sessionStorage.setUser(response.data);
      }

      setSnackbar({
        open: true,
        message: t('profile.updateProfilePage.success'),
        severity: 'success',
      });
      setTimeout(() => {
        // Router from next-intl automatically adds locale prefix
        router.push('/profile');
      }, 1500);
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error?.response?.data?.message || t('profile.updateProfilePage.error'),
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
          {t('profile.updateProfilePage.signInRequired')}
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
          {t('profile.updateProfilePage.title')}
        </StyledTitle>

        <StyledAvatarContainer>
          <StyledAvatar
            src={photoPreview || undefined}
            bgcolor="primary.main"
          >
            {user.name ? user.name.charAt(0).toUpperCase() : user.email?.charAt(0).toUpperCase()}
          </StyledAvatar>
          <StyledUploadButton
            variant="outlined"
            component="label"
            startIcon={<PhotoCameraIcon />}
          >
            {t('profile.updateProfilePage.uploadPhoto')}
            <input
              type="file"
              hidden
              accept="image/*"
              onChange={handlePhotoChange}
            />
          </StyledUploadButton>
        </StyledAvatarContainer>

        <FormProvider {...formProps}>
          <form onSubmit={formProps.handleSubmit(onSubmit)}>
            <StyledFormContainer>
              <FormInput
                name="name"
                label={t('profile.updateProfilePage.fullName')}
                placeholder={t('profile.updateProfilePage.fullNamePlaceholder')}
                aria-label={t('profile.updateProfilePage.fullName')}
              />
              <FormInput
                name="email"
                label={t('profile.updateProfilePage.email')}
                placeholder={t('profile.updateProfilePage.emailPlaceholder')}
                type="email"
                aria-label={t('profile.updateProfilePage.email')}
              />
              <StyledButtonsContainer>
                <StyledButton
                  type="submit"
                  variant="contained"
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={24} /> : t('profile.updateProfilePage.saveChanges')}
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

export default UpdateProfile;

