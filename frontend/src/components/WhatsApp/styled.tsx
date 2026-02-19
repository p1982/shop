'use client';
import { styled } from '@mui/material/styles';
import { Fab } from '@mui/material';

export const WhatsAppButton = styled(Fab)(({ theme }) => ({
  position: 'fixed',
  bottom: 20,
  left: 20,
  zIndex: 1000,
  backgroundColor: '#25D366',
  color: '#fff',
  '&:hover': {
    backgroundColor: '#20BA5A',
  },
  [theme.breakpoints.down('sm')]: {
    bottom: 15,
    left: 15,
    width: 56,
    height: 56,
  },
}));

export const StyledWhatsAppIcon = styled('svg')({
  fontSize: 32,
});
