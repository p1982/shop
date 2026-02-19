'use client';

import { Button, Divider, Typography, Box } from '@mui/material';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, Suspense } from 'react';
import { StyledTypography } from './styled';
import useEmailConfirmStore from '@/store/email-confirm/email-confirm-store';

const EmailConfirmationContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const t = useTranslations('emailConfirmation');

  const { name, setUserFromToken } = useEmailConfirmStore();

  const handleClick = () => {
    // TODO: when backend email-confirm endpoint is ready,
    // call it here before redirect.
    router.push('/');
  };

  useEffect(() => {
    if (token) {
      setUserFromToken(token);
    }
  }, [token, setUserFromToken]);

  return (
    <Box>
      <Typography variant="h3" gutterBottom>
        {t('greeting', { name: name || '' })}
      </Typography>
      <Typography variant="body2" gutterBottom>
        {t('description')}
      </Typography>
      <Button variant="contained" onClick={handleClick}>
        {t('confirmButton')}
      </Button>
      <Divider />
      <StyledTypography
        variant="caption"
        dangerouslySetInnerHTML={{ __html: t('helpText') }}
      />
    </Box>
  );
};

const EmailConfirmation = () => {
  const t = useTranslations('common');
  return (
    <Suspense fallback={<Typography>{t('loading')}</Typography>}>
      <EmailConfirmationContent />
    </Suspense>
  );
};

export default EmailConfirmation;
