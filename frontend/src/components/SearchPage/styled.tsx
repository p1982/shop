'use client';

import { Box, Typography, styled } from '@mui/material';

export const StyledLoadingContainer = styled(Box)(() => ({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '50vh',
}));

export const StyledPageContainer = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'column',
  minHeight: '100vh',
}));

export const StyledErrorContainer = styled(Box)(() => ({
  padding: 4,
  textAlign: 'center',
}));

export const StyledContentContainer = styled(Box)(() => ({
  padding: 3,
}));

export const StyledResultsTypography = styled(Typography)(() => ({
  marginBottom: 2,
}));

export const StyledProductsLoadingContainer = styled(Box)(() => ({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '200px',
}));

export const StyledEmptyTypography = styled(Typography)(() => ({
  textAlign: 'center',
  padding: 4,
}));
