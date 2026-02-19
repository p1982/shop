import { Box, Link, styled } from '@mui/material';

export const StyledForm = styled('form')(() => ({
  display: 'flex',
  flexDirection: 'column',
  gap: '20px',
  maxWidth: '680px',
}));

export const StyledBox = styled(Box)(() => ({
  width: '100%',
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

export const StyledRowContainer = styled(Box)(() => ({
  display: 'flex',
  gap: 2,
}));

export const StyledLinkPolicy = styled(Link)(({ theme }) => ({
  color: theme.palette.custom.additional.blue,
  textDecoration: 'underline',
  textDecorationColor: theme.palette.custom.additional.blue,
}));
