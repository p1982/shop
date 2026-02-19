'use client';
import { Box, Button, styled } from '@mui/material';

export const StyledForm = styled('form')(() => ({
  display: 'flex',
  flexDirection: 'column',
  gap: '20px',
  maxWidth: '680px',
}));

export const StyledDividerWrapper = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '10px',
  width: '100%',
  textAlign: 'center',
  marginTop: theme.spacing(2),
  marginBottom: theme.spacing(2),
}));

export const StyledForgotPasswordContainer = styled(Box)(() => ({
  textAlign: 'right',
  marginBottom: 2,
}));

export const StyledForgotPasswordButton = styled(Button)(() => ({
  textTransform: 'none',
}));
