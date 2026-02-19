'use client';
import { styled } from '@mui/material/styles';
import { Fab } from '@mui/material';

export const ScrollToTopButton = styled(Fab)(({ theme }) => ({
  position: 'fixed',
  bottom: 20,
  right: 20,
  zIndex: 1000,
  backgroundColor: theme.palette.primary.main,
  color: '#fff',
  '&:hover': {
    backgroundColor: theme.palette.primary.dark,
  },
  [theme.breakpoints.down('sm')]: {
    bottom: 15,
    right: 15,
    width: 56,
    height: 56,
  },
}));

export const StyledIcon = styled('svg')({
  fontSize: 28,
});
