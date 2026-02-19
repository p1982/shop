'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ToastContainer, toast } from 'react-toastify';
import { useForm, FormProvider } from 'react-hook-form';
import { Button, Typography } from '@mui/material';
import { zodResolver } from '@hookform/resolvers/zod';
import { schemaSignin, UserSigninRequest } from '@shop/shared';
import { StyledDividerWrapper, StyledForm, StyledForgotPasswordContainer, StyledForgotPasswordButton } from './styled';
import FormInput from '@components/Input/Input';
import OAuthButtons from '@/components/OAuthButtons/OAuthButtons';
import useUserStore from '@/store/user/user-store';

const Signin = () => {
  const t = useTranslations();
  const fetchUser = useUserStore(state => state.fetchUser);
  const router = useRouter();
  const params = useParams();
  const locale = params?.locale as string || 'uk';
  const formProps = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    resolver: zodResolver(schemaSignin),
  });

  const onSubmit = async (data: UserSigninRequest) => {
    // Give the user immediate feedback while the network request is pending.
    const loadingToastId = toast.loading(t('common.loading'));
    try {
      // Delegate the actual API call to the global store so tokens are persisted centrally.
      const result = await fetchUser(data);
      toast.dismiss(loadingToastId);
      await new Promise(resolve => setTimeout(resolve, 1000));
      if (result) {
        toast.success(t('auth.signin.success'));
        setTimeout(() => router.push('/'), 1000);
      } else {
        toast.error(t('auth.signin.failed'));
      }
    } catch (error) {
      toast.dismiss(loadingToastId);
      await new Promise(resolve => setTimeout(resolve, 1000));
      const errorMessage =
        error instanceof Error ? error.message : t('common.error');
      toast.error(errorMessage);
    }
  };

  return (
    <FormProvider {...formProps}>
      <ToastContainer />
      <StyledForm onSubmit={formProps.handleSubmit(data => onSubmit(data))}>
        <Typography variant="h2">{t('home.welcome')}</Typography>
        <FormInput
          name="email"
          placeholder={t('auth.signin.email')}
          label={t('auth.signin.email')}
        />
        <FormInput
          name="password"
          type="password"
          placeholder={t('auth.signin.password')}
          label={t('auth.signin.password')}
        />
        <StyledForgotPasswordContainer>
          <StyledForgotPasswordButton
            variant="text"
            size="small"
            onClick={() => router.push('/forgot-password')}
          >
            {t('auth.signin.forgotPassword')}
          </StyledForgotPasswordButton>
        </StyledForgotPasswordContainer>
        <StyledDividerWrapper>
          <Button type="submit" variant="contained" color="primary">
            {t('auth.signin.signinButton')}
          </Button>
        </StyledDividerWrapper>
        
        {/* OAuth authentication buttons */}
        <OAuthButtons />
      </StyledForm>
    </FormProvider>
  );
};

export default Signin;
