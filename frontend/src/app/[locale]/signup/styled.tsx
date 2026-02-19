'use client';
import { Box, Link, styled } from '@mui/material';

export const StyledBox = styled(Box)(() => ({
  minHeight: '100vh',
  width: '100%',
  margin: '0 auto',
  maxWidth: '680px',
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
