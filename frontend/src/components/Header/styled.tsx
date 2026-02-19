'use client';
import { styled } from '@mui/material/styles';
import { Box, IconButton, Avatar } from '@mui/material';

export const HeaderContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: theme.spacing(2, 3),
  gap: theme.spacing(2),
  borderBottom: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
}));

export const SearchContainer = styled(Box)(({ theme }) => ({
  flex: 1,
  maxWidth: '600px',
  margin: '0 auto',
}));

export const ActionsContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(2),
}));

export const StyledIconButton = styled(IconButton)({
  cursor: 'pointer',
  '&:hover': {
    opacity: 0.8,
  },
});

export const StyledAvatar = styled(Avatar)(({ theme }) => ({
  width: 40,
  height: 40,
  backgroundColor: theme.palette.primary.main,
}));
