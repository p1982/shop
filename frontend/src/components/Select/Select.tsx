'use client';

/**
 * Form Select Component
 * 
 * A reusable select input component for React Hook Form.
 * Integrates with Material-UI Select and provides validation support.
 * 
 * @component
 * @example
 * ```tsx
 * <FormProvider {...formProps}>
 *   <FormSelect
 *     name="cityId"
 *     label="Місто"
 *     placeholder="Виберіть місто"
 *     options={[
 *       { value: 1, label: 'Київ' },
 *       { value: 2, label: 'Львів' }
 *     ]}
 *     required
 *   />
 * </FormProvider>
 * ```
 */

import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { FormControl, InputLabel, MenuItem, Select as MuiSelect, FormHelperText } from '@mui/material';
import { StyledInputWrapper, StyledLabel } from '../Input/styled';

/**
 * Select Option Interface
 * 
 * @interface SelectOption
 * @property value - Option value (string or number)
 * @property label - Display label for the option
 */
interface SelectOption {
  value: string | number;
  label: string;
}

/**
 * Form Select Component Props
 * 
 * @interface FormSelectProps
 * @property name - Field name for React Hook Form (must match form field name)
 * @property label - Optional label text displayed above the select
 * @property placeholder - Optional placeholder text shown when no option is selected
 * @property options - Array of select options
 * @property required - Whether the field is required (default: false)
 */
interface FormSelectProps {
  name: string;
  label?: string;
  placeholder?: string;
  options: SelectOption[];
  required?: boolean;
}

const FormSelect: React.FC<FormSelectProps> = ({
  name,
  label,
  placeholder,
  options,
  required = false,
}) => {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      rules={{ required: required ? `${label} обов'язкове поле` : false }}
      render={({ field, fieldState: { error } }) => (
        <StyledInputWrapper>
          {label && <StyledLabel htmlFor={name}>{label}</StyledLabel>}
          <FormControl fullWidth error={!!error}>
            <MuiSelect
              {...field}
              id={name}
              displayEmpty
              value={field.value || ''}
              onChange={(e) => field.onChange(e.target.value)}
            >
              {placeholder && (
                <MenuItem value="" disabled>
                  {placeholder}
                </MenuItem>
              )}
              {options.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </MuiSelect>
            {error && <FormHelperText>{error.message}</FormHelperText>}
          </FormControl>
        </StyledInputWrapper>
      )}
    />
  );
};

export default FormSelect;

