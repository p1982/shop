'use client';
import { Link, styled } from '@mui/material';

export const StyledLink = styled(Link)(({ theme }) => {
  return {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    height: '30px',
    color: theme.palette.custom.black.mediumEmphasis,
    marginBottom: '10px',
  };
});
