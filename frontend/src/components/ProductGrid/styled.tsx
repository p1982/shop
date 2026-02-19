'use client';

import { Box, Typography, styled } from '@mui/material';
import { ProductCard } from '../LatestProductsSection/styled';

export const StyledEmptyTypography = styled(Typography)(() => ({
  textAlign: 'center',
  padding: 4,
}));

export const StyledProductCard = styled(ProductCard)(() => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
}));

export const StyledImageTypography = styled(Typography)(() => ({
  color: 'inherit',
}));

export const StyledPriceTypography = styled(Typography)(() => ({
  marginTop: 1,
}));

export const StyledPaginationContainer = styled(Box)(() => ({
  display: 'flex',
  justifyContent: 'center',
  marginTop: 4,
  marginBottom: 2,
}));
