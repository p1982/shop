'use client';
import { styled } from '@mui/material/styles';
import { Box } from '@mui/material';

export const formControlStyles = {
  minWidth: 50,
};

export const selectStyles = {
  '& .MuiSelect-select': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '8px 12px !important',
  },
  '& .MuiSelect-icon': {
    display: 'none', // Hide dropdown arrow
  },
  '& .MuiSelect-iconOpen': {
    display: 'none',
  },
};

export const MenuItemContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
});

export const FlagEmoji = styled('span')({
  fontSize: '1.2rem',
});
