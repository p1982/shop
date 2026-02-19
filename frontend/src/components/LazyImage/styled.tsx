'use client';

import { Box, Skeleton, styled } from '@mui/material';

export const StyledSkeleton = styled(Skeleton)(() => ({
  position: 'absolute',
  top: 0,
  left: 0,
  borderRadius: 'inherit',
}));

export const StyledErrorContainer = styled(Box)(({ theme }) => ({
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: theme.palette.grey[200],
  color: theme.palette.text.secondary,
}));
