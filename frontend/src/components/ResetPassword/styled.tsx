import { Box, Button, Paper, TextField, Typography, Alert, Snackbar, CircularProgress } from '@mui/material';
import { styled } from '@mui/material/styles';

export const StyledContainer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(4),
  maxWidth: 500,
  margin: '0 auto',
}));

export const StyledLoadingContainer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(4),
  maxWidth: 500,
  margin: '0 auto',
  textAlign: 'center',
}));

export const StyledBackButton = styled(Button)(({ theme }) => ({
  marginBottom: theme.spacing(3),
}));

export const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
}));

export const StyledTitle = styled(Typography)(() => ({
  // Title styles are handled by variant="h4" and gutterBottom
}));

export const StyledDescription = styled(Typography)(({ theme }) => ({
  marginBottom: theme.spacing(3),
}));

export const StyledPasswordTextField = styled(TextField)(({ theme }) => ({
  marginBottom: theme.spacing(2),
}));

export const StyledConfirmTextField = styled(TextField)(({ theme }) => ({
  marginBottom: theme.spacing(3),
}));

export const StyledSubmitButton = styled(Button)(() => ({
  // Button styles are handled by variant, color, fullWidth, size props
}));

export const StyledSnackbar = styled(Snackbar)(() => ({
  // Snackbar positioning is handled by anchorOrigin prop
}));

export const StyledAlert = styled(Alert)(() => ({
  width: '100%',
}));

export const StyledLoadingText = styled(Typography)(({ theme }) => ({
  marginTop: theme.spacing(2),
}));

