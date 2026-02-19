'use client';
import { Box, styled } from '@mui/material';

export const StyledTypography = styled('div')(() => ({
  marginTop: '10px',
}));

export const StyledBtnWrapper = styled('div')(() => ({
  marginTop: '10px',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '32px',
}));

export const StyledPageContainer = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'column',
  minHeight: '100vh',
}));
