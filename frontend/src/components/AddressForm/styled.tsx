'use client';

import { Box, Paper, styled } from '@mui/material';

export const StyledLoadingContainer = styled(Box)(() => ({
  display: 'flex',
  justifyContent: 'center',
  padding: 3,
}));

export const StyledPaper = styled(Paper)(() => ({
  padding: 3,
  marginBottom: 3,
}));

export const StyledFormContainer = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
}));

export const StyledRowContainer = styled(Box)(() => ({
  display: 'flex',
  gap: 2,
}));

export const StyledButtonsContainer = styled(Box)(() => ({
  display: 'flex',
  gap: 2,
  marginTop: 2,
}));
