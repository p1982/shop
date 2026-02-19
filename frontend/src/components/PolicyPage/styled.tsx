'use client';

import { Box, Container, Paper, Typography, Divider, styled } from '@mui/material';

export const StyledContainer = styled(Container)(() => ({
  paddingTop: 4,
  paddingBottom: 4,
}));

export const StyledPaper = styled(Paper)(() => ({
  padding: 4,
}));

export const StyledTitle = styled(Typography)(() => ({
  marginBottom: 3,
}));

export const StyledLastUpdated = styled(Typography)(() => ({
  marginBottom: 4,
}));

export const StyledDivider = styled(Divider)(() => ({
  marginBottom: 4,
}));

export const StyledSection = styled(Box)(() => ({
  marginBottom: 4,
}));

export const StyledList = styled(Typography)(() => ({
  paddingLeft: 3,
  marginTop: 2,
}));

export const StyledSectionDivider = styled(Divider)(() => ({
  marginTop: 4,
  marginBottom: 4,
}));

export const StyledLink = styled('a')(() => ({
  color: 'inherit',
}));
