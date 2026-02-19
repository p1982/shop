'use client';

import { Box, Divider, FormControl, Button, styled, Typography } from '@mui/material';

export const StyledHeaderContainer = styled(Box)(() => ({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 2,
}));

export const StyledDivider = styled(Divider)(() => ({
  marginBottom: 3,
}));

export const StyledSectionDivider = styled(Divider)(() => ({
  marginTop: 2,
  marginBottom: 2,
}));

export const StyledPriceRangeContainer = styled(Box)(() => ({
  marginTop: 2,
}));

export const StyledSliderContainer = styled(Box)(() => ({
  marginTop: 2,
}));

export const StyledPriceInputsContainer = styled(Box)(() => ({
  display: 'flex',
  gap: 2,
  marginTop: 2,
}));

export const StyledSortContainer = styled(Box)(() => ({
  display: 'flex',
  gap: 2,
  flexWrap: 'wrap',
}));

export const StyledFormControl = styled(FormControl)(() => ({
  minWidth: 150,
}));

export const StyledFormControlSmall = styled(FormControl)(() => ({
  minWidth: 120,
}));

export const StyledSectionTitle = styled(Typography)(() => ({
  cursor: 'pointer',
}));

export const StyledApplyFilterButton = styled(Button)(() => ({
  width: '116px',
}));

export const StyledApplyFilterContainer = styled(Box)(() => ({
  display: 'flex',
  justifyContent: 'center',
  marginTop: 3,
}));
