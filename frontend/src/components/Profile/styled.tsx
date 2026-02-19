'use client';

import { Box, Paper, Avatar, Typography, Divider, Button, styled } from '@mui/material';

export const StyledContainer = styled(Box)(() => ({
  padding: 3,
}));

export const StyledLoadingContainer = styled(Box)(() => ({
  padding: 4,
  textAlign: 'center',
}));

export const StyledPaper = styled(Paper)(() => ({
  padding: 4,
  marginBottom: 4,
}));

export const StyledProfileHeader = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  gap: 3,
  marginBottom: 3,
}));

export const StyledProfileAvatar = styled(Avatar)(() => ({
  width: 100,
  height: 100,
  fontSize: '2.5rem',
}));

export const StyledProfileInfo = styled(Box)(() => ({
  flex: 1,
}));

export const StyledRoleTypography = styled(Typography)(() => ({
  marginTop: 1,
}));

export const StyledDivider = styled(Divider)(() => ({
  marginTop: 3,
  marginBottom: 3,
}));

export const StyledButtonsContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  [theme.breakpoints.up('sm')]: {
    flexDirection: 'row',
  },
}));

export const StyledFavoritesHeader = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  gap: 1,
  marginBottom: 3,
}));

export const StyledLoadingBox = styled(Box)(() => ({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '200px',
}));

export const StyledEmptyTypography = styled(Typography)(() => ({
  textAlign: 'center',
  padding: 4,
}));
