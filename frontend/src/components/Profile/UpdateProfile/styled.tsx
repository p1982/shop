'use client';

import { Box, Paper, Typography, Avatar, Button, Alert, styled } from '@mui/material';

export const StyledLoadingContainer = styled(Box)(() => ({
  padding: 4,
  textAlign: 'center',
}));

export const StyledContainer = styled(Box)(() => ({
  padding: 3,
  maxWidth: 600,
  margin: '0 auto',
}));

export const StyledPaper = styled(Paper)(() => ({
  padding: 4,
}));

export const StyledTitle = styled(Typography)(() => ({
  marginBottom: 3,
}));

export const StyledAvatarContainer = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  marginBottom: 4,
}));

export const StyledAvatar = styled(Avatar)(() => ({
  width: 120,
  height: 120,
  marginBottom: 2,
  fontSize: '3rem',
}));

export const StyledUploadButton = styled(Button)(() => ({
  marginBottom: 2,
}));

export const StyledFormContainer = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'column',
  gap: 3,
}));

export const StyledButtonsContainer = styled(Box)(() => ({
  display: 'flex',
  gap: 2,
  marginTop: 2,
}));

export const StyledButton = styled(Button)(() => ({
  flex: 1,
}));

export const StyledAlert = styled(Alert)(() => ({
  width: '100%',
}));
