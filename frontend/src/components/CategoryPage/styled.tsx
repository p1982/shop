'use client';

import { Box, Typography, styled } from '@mui/material';

export const StyledLoadingContainer = styled(Box)(() => ({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '50vh',
}));

export const StyledErrorContainer = styled(Box)(() => ({
  padding: 4,
  textAlign: 'center',
}));

export const StyledPageContainer = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'column',
  minHeight: '100vh',
}));

export const StyledContentContainer = styled(Box)(() => ({
  padding: 3,
}));

export const StyledFiltersAndProductsContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'row',
  gap: theme.spacing(3),
  width: '100%',
  [theme.breakpoints.down('md')]: {
    flexDirection: 'column',
  },
}));

export const StyledFilterContainer = styled(Box)(({ theme }) => ({
  width: '25%',
  flexShrink: 0,
  [theme.breakpoints.down('md')]: {
    width: '100%',
  },
}));

export const StyledProductsContainer = styled(Box)(({ theme }) => ({
  width: '75%',
  flexGrow: 1,
  [theme.breakpoints.down('md')]: {
    width: '100%',
  },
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
