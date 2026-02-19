'use client';

import { Typography, styled } from '@mui/material';
import { ProductCard } from '../LatestProductsSection/styled';

export const StyledSwiper = styled('div')(() => ({
  paddingBottom: '40px',
}));

export const StyledSwiperSlide = styled('div')(() => ({
  height: 'auto',
  display: 'flex',
}));

export const StyledProductCard = styled(ProductCard)(() => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
}));

export const StyledImageTypography = styled(Typography)(() => ({
  color: 'inherit',
}));
