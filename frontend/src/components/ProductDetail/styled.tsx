'use client';

import { Box, Paper, Typography, Button, Grid, Alert, styled } from '@mui/material';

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

export const StyledGridContainer = styled(Grid)(() => ({
  marginTop: 2,
}));

export const StyledMainImagePaper = styled(Paper)(() => ({
  width: '100%',
  aspectRatio: '1',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
  marginBottom: 2,
}));

export const StyledPlaceholderPaper = styled(Paper)(({ theme }) => ({
  width: '100%',
  aspectRatio: '1',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: theme.palette.grey[200],
}));

export const StyledThumbnailContainer = styled(Box)(() => ({
  display: 'flex',
  gap: 1,
  flexWrap: 'wrap',
}));

export const StyledThumbnailPaper = styled(Paper)<{ selected?: boolean }>(({ theme, selected }) => ({
  width: 80,
  height: 80,
  cursor: 'pointer',
  border: selected ? 2 : 0,
  borderColor: theme.palette.primary.main,
  overflow: 'hidden',
  '&:hover': {
    opacity: 0.8,
  },
}));

export const StyledCategoryButton = styled(Button)(() => ({
  marginBottom: 2,
  textTransform: 'none',
}));

export const StyledProductHeader = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: 2,
}));

export const StyledPriceTypography = styled(Typography)(() => ({
  fontWeight: 600,
  marginBottom: 3,
}));

export const StyledDescriptionTypography = styled(Typography)(() => ({
  marginBottom: 3,
}));

export const StyledAddToCartButton = styled(Button)(() => ({
  marginBottom: 2,
}));

export const StyledProductIdContainer = styled(Box)(() => ({
  marginTop: 3,
}));

export const StyledAlert = styled(Alert)(() => ({
  width: '100%',
}));
