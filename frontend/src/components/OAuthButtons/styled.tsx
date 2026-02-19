'use client';
import { styled } from '@mui/material/styles';
import { Box, Button, Divider } from '@mui/material';

export const OAuthContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1.5),
  marginTop: theme.spacing(2),
  marginBottom: theme.spacing(2),
}));

export const StyledOAuthButton = styled(Button)(({ theme }) => ({
  width: '100%',
  padding: theme.spacing(1.25, 2),
  textTransform: 'none',
  fontSize: '1rem',
  fontWeight: 500,
  borderRadius: theme.shape.borderRadius,
  boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)',
  transition: 'all 0.3s cubic-bezier(.25,.8,.25,1)',
  '&:hover': {
    boxShadow: '0 3px 6px rgba(0,0,0,0.16), 0 3px 6px rgba(0,0,0,0.23)',
    transform: 'translateY(-1px)',
  },
}));

export const GoogleButton = styled(StyledOAuthButton)({
  backgroundColor: '#fff',
  color: '#757575',
  border: '1px solid #dadce0',
  '&:hover': {
    backgroundColor: '#f8f9fa',
    borderColor: '#dadce0',
  },
});

export const FacebookButton = styled(StyledOAuthButton)({
  backgroundColor: '#1877f2',
  color: '#fff',
  '&:hover': {
    backgroundColor: '#166fe5',
  },
});

export const DividerContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  margin: theme.spacing(2, 0),
}));

export const StyledDivider = styled(Divider)({
  flex: 1,
});
