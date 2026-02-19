'use client';

import { Box, Typography, Paper, Divider, Alert, styled } from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';

export const StyledLoadingContainer = styled(Box)(() => ({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '400px',
}));

export const StyledEmptyContainer = styled(Box)(() => ({
  padding: 4,
  textAlign: 'center',
}));

export const StyledEmptyIcon = styled(ShoppingCartIcon)(() => ({
  fontSize: 80,
  marginBottom: 2,
}));

export const StyledEmptyDescription = styled(Typography)(() => ({
  marginBottom: 3,
}));

export const StyledContentContainer = styled(Box)(() => ({
  padding: 3,
}));

export const StyledHeaderContainer = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  gap: 2,
  marginBottom: 3,
}));

export const StyledHeaderIcon = styled(ShoppingCartIcon)(() => ({
  fontSize: 40,
}));

export const StyledProductImage = styled(Box)(() => ({
  width: 80,
  height: 80,
  objectFit: 'cover',
  borderRadius: 1,
  cursor: 'pointer',
}));

export const StyledProductInfo = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  gap: 2,
}));

export const StyledProductTitle = styled(Typography)(() => ({
  cursor: 'pointer',
  '&:hover': {
    textDecoration: 'underline',
  },
}));

export const StyledQuantityContainer = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 1,
}));

export const StyledQuantityTypography = styled(Typography)(() => ({
  minWidth: 30,
  textAlign: 'center',
}));

export const StyledSummaryContainer = styled(Box)(() => ({
  display: 'flex',
  justifyContent: 'flex-end',
  marginTop: 3,
}));

export const StyledSummaryPaper = styled(Paper)(() => ({
  padding: 3,
  minWidth: 300,
}));

export const StyledSummaryHeader = styled(Box)(() => ({
  display: 'flex',
  justifyContent: 'space-between',
  marginBottom: 2,
}));

export const StyledSummaryDivider = styled(Divider)(() => ({
  marginTop: 2,
  marginBottom: 2,
}));

export const StyledSummaryButtons = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
}));

export const StyledAlert = styled(Alert)(() => ({
  width: '100%',
}));
