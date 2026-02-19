'use client';
import { styled } from '@mui/material/styles';
import { Fab } from '@mui/material';

export const TelegramButton = styled(Fab)(({ theme }) => ({
  position: 'fixed',
  bottom: 90,
  left: 20,
  zIndex: 1000,
  backgroundColor: '#0088cc',
  color: '#fff',
  '&:hover': {
    backgroundColor: '#0077b5',
  },
  [theme.breakpoints.down('sm')]: {
    bottom: 85,
    left: 15,
    width: 56,
    height: 56,
  },
}));

export const StyledTelegramIcon = styled('svg')({
  fontSize: 32,
});
