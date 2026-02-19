import React from 'react';
import { FormHelperText } from '@mui/material';
import { Controller, useFormContext } from 'react-hook-form';
import { StyledCheckbox, StyledFormControlLabel } from './styled';

const CheckboxInput = ({
  name,
  label,
}: {
  name: string;
  label: React.ReactNode;
}) => {
  const { control } = useFormContext();
  return (
    <>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <>
            <StyledFormControlLabel
              control={<StyledCheckbox {...field} checked={!!field.value} />}
              label={label}
            />
            {error && <FormHelperText error>{error.message}</FormHelperText>}
          </>
        )}
      />
    </>
  );
};

export default CheckboxInput;
