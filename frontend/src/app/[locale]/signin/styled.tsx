'use client';
import { Box, Link, styled } from '@mui/material';

export const StyledBox = styled(Box)(() => ({
  minHeight: '100vh',
  width: '100%',
}));

export const StyledLinkSignin = styled(Link)(({ theme }) => ({
  color: theme.palette.custom.additional.blue,
  textDecoration: 'underline',
  textDecorationColor: theme.palette.custom.additional.blue,
  fontSize: '16px',
  fontWeight: 500,
  lineHeight: '1.5',
}));

export const StyledSection = styled(Box)(() => ({
  padding: '20px 0 20px 50px',
}));

export const StyledDiv = styled('div')(() => ({
  maxWidth: '450px',
  margin: '0 auto',
}));

export const StyledButtonWrapper = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  gap: '32px',
}));
