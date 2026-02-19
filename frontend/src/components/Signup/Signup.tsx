'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ToastContainer, toast } from 'react-toastify';
import { useForm, FormProvider } from 'react-hook-form';
import { Button, Typography } from '@mui/material';
import { zodResolver } from '@hookform/resolvers/zod';
import FormInput from '../Input/Input';
import { UserSignupRequest, SignupSchema } from '@shop/shared';
import { schemaSignup } from '@shop/shared';
import { StyledBox, StyledDividerWrapper, StyledForm, StyledRowContainer } from './styled';
import CheckboxInput from '../Checkbox/Checkbox';
import OAuthButtons from '@/components/OAuthButtons/OAuthButtons';
import useUserStore from '@/store/user/user-store';

const Signup = () => {
  const t = useTranslations();
  const router = useRouter();
  const fetchUser = useUserStore(state => state.fetchSignup);
  const formProps = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      agreeToTerms: false,
    },
    resolver: zodResolver(schemaSignup),
  });

  const onSubmit = async (data: SignupSchema) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { confirmPassword, agreeToTerms, ...rest } = data;
    // Display a non-blocking loading toast while we create the account.
    const loadingToastId = toast.loading(t('common.loading'));
    try {
      // The store handles everything related to API calls and token persistence.
      const result = await fetchUser(rest as UserSignupRequest);
      toast.dismiss(loadingToastId);
      await new Promise(resolve => setTimeout(resolve, 1000));
      if (result) {
        toast.success(t('auth.signup.success'));
        setTimeout(() => router.push('/'), 1000);
      } else {
        toast.error(t('auth.signup.failed'));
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
        <StyledBox></StyledBox>
        <StyledRowContainer>
          <FormInput
            name="name"
            placeholder={t('auth.signup.name')}
            label={t('auth.signup.name')}
            aria-label={t('auth.signup.name')}
          />
          <FormInput
            name="email"
            placeholder={t('auth.signup.email')}
            label={t('auth.signup.email')}
            aria-label={t('auth.signup.email')}
          />
        </StyledRowContainer>
        <StyledRowContainer>
          <FormInput
            name="password"
            type="password"
            placeholder={t('auth.signup.password')}
            label={t('auth.signup.password')}
            aria-label={t('auth.signup.password')}
          />
          <FormInput
            name="confirmPassword"
            type="password"
            placeholder={t('auth.signup.confirmPassword')}
            label={t('auth.signup.confirmPassword')}
            aria-label={t('auth.signup.confirmPassword')}
          />
        </StyledRowContainer>
        <CheckboxInput
          name="agreeToTerms"
          label={
            <Typography variant="body2">
              {t('auth.signup.agreeToTerms')}
            </Typography>
          }
        />
        <StyledDividerWrapper>
          <Button type="submit" variant="contained" color="primary">
            {t('auth.signup.signupButton')}
          </Button>
        </StyledDividerWrapper>
        
        {/* OAuth authentication buttons */}
        <OAuthButtons />
      </StyledForm>
    </FormProvider>
  );
};

export default Signup;
