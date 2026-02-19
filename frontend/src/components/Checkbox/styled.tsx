import { Checkbox, FormControlLabel, styled } from '@mui/material';

export const StyledFormControlLabel = styled(FormControlLabel)(() => ({
  display: 'flex',
  gap: '10px',
  alignItems: 'baseline',
  '& .MuiCheckbox-root': {
    marginTop: '20px',
  },
}));

export const StyledCheckbox = styled(Checkbox)(({ theme }) => ({
  '& .MuiCheckbox-root': {
    width: '100%',
    height: '100%',
    borderRadius: '6px',
    color: theme.palette.custom.additional.lightBlue,
    '& .Mui-checked': {
      color: theme.palette.custom.additional.lightBlue,
    },
  },
  '& .MuiSvgIcon-root': {
    borderRadius: '6px',
    color: theme.palette.custom.additional.lightBlue,
    border: theme.palette.custom.black.highEmphasis,
  },
}));
