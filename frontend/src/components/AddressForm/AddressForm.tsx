'use client';

/**
 * Address Form Component
 * 
 * Form component for creating and editing user addresses.
 * 
 * Features:
 * - City selection from existing cities or create new city
 * - Street, building, apartment, postal code fields
 * - Optional address label (e.g., "Home", "Work")
 * - Default address toggle
 * - Form validation with React Hook Form
 * 
 * @component
 * @example
 * ```tsx
 * <AddressForm
 *   onSubmit={(addressId) => console.log('Address created:', addressId)}
 *   onCancel={() => console.log('Cancelled')}
 * />
 * ```
 */

import React, { useEffect, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { Button, Typography, CircularProgress } from '@mui/material';
import { useTranslations } from 'next-intl';
import FormInput from '../Input/Input';
import FormSelect from '../Select/Select';
import CheckboxInput from '../Checkbox/Checkbox';
import cityService from '@/api/city-service';
import addressService from '@/api/address-service';
import { CityEntity } from '@shop/shared';
import { sessionStorage } from '@/store/user/session-storage';
import {
  StyledLoadingContainer,
  StyledPaper,
  StyledFormContainer,
  StyledRowContainer,
  StyledButtonsContainer,
} from './styled';

/**
 * Address Form Data Interface
 * 
 * Defines the structure of form data for address creation/editing.
 * 
 * @interface AddressFormData
 */
interface AddressFormData {
  /** Selected city ID, empty string, or 'new' for new city */
  cityId: number | '' | 'new';
  /** New city name (only used when cityId is 'new') */
  newCityName: string;
  /** Street name */
  street: string;
  /** Building/house number */
  building: string;
  /** Apartment/unit number */
  apartment: string;
  /** Postal code */
  postalCode: string;
  /** Address label (e.g., "Home", "Work") */
  label: string;
  /** Whether this is the default address */
  isDefault: boolean;
}

/**
 * Address Form Component Props
 * 
 * @interface AddressFormProps
 * @property onSubmit - Callback when form is submitted successfully (receives created address ID)
 * @property onCancel - Optional callback when form is cancelled
 * @property initialAddressId - Optional address ID for editing existing address
 */
interface AddressFormProps {
  onSubmit: (addressId: number) => void;
  onCancel?: () => void;
  initialAddressId?: number | null;
}

const AddressForm: React.FC<AddressFormProps> = ({ onSubmit, onCancel, initialAddressId }) => {
  const t = useTranslations();
  const [cities, setCities] = useState<CityEntity[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const user = sessionStorage.getUser();

  const [showNewCityInput, setShowNewCityInput] = useState(false);

  const formProps = useForm<AddressFormData>({
    defaultValues: {
      cityId: '',
      newCityName: '',
      street: '',
      building: '',
      apartment: '',
      postalCode: '',
      label: '',
      isDefault: false,
    },
  });

  const watchedCityId = formProps.watch('cityId');

  useEffect(() => {
    const fetchCities = async () => {
      try {
        const response = await cityService.getCities();
        if (response.success && response.data) {
          setCities(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch cities:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCities();
  }, []);

  // Show new city input when "Інше місто" is selected
  useEffect(() => {
    if (watchedCityId === 'new') {
      setShowNewCityInput(true);
    } else {
      setShowNewCityInput(false);
      formProps.setValue('newCityName', '');
    }
  }, [watchedCityId, formProps]);

  const handleSubmit = async (data: AddressFormData) => {
    if (!user?.id) {
      return;
    }

    if (!data.street || !data.building) {
      return;
    }

    setSubmitting(true);
    try {
      const userId = typeof user.id === 'string' ? parseInt(user.id, 10) : user.id;

      // If new city is selected, create address with city in one transaction
      if (data.cityId === 'new') {
        if (!data.newCityName || data.newCityName.trim() === '') {
          formProps.setError('newCityName', {
            type: 'required',
            message: t('cityNameRequired'),
          });
          setSubmitting(false);
          return;
        }

        const response = await addressService.createAddressWithCity({
          userId,
          street: data.street,
          building: data.building,
          apartment: data.apartment || null,
          postalCode: data.postalCode || null,
          label: data.label || null,
          isDefault: data.isDefault || false,
          city: {
            name: data.newCityName.trim(),
          },
        });

        if (response.success && response.data) {
          // Update cities list with the newly created city
          // The city is returned in the response, but we need to fetch it
          // For now, we'll refetch cities list
          const citiesResponse = await cityService.getCities();
          if (citiesResponse.success && citiesResponse.data) {
            setCities(citiesResponse.data);
          }

          const addressId = typeof response.data.id === 'string' ? parseInt(response.data.id, 10) : response.data.id;
          onSubmit(addressId);
        }
      } else {
        // Use existing city
        if (!data.cityId) {
          setSubmitting(false);
          return;
        }

        const response = await addressService.createAddress({
          userId,
          cityId: Number(data.cityId),
          street: data.street,
          building: data.building,
          apartment: data.apartment || null,
          postalCode: data.postalCode || null,
          label: data.label || null,
          isDefault: data.isDefault || false,
        });

        if (response.success && response.data) {
          const addressId = typeof response.data.id === 'string' ? parseInt(response.data.id, 10) : response.data.id;
          onSubmit(addressId);
        }
      }
    } catch (error) {
      console.error('Failed to create address:', error);
      if (data.cityId === 'new') {
        formProps.setError('newCityName', {
          type: 'server',
          message: 'Не вдалося створити місто та адресу. Спробуйте ще раз.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <StyledLoadingContainer>
        <CircularProgress />
      </StyledLoadingContainer>
    );
  }

  const t = useTranslations('address');
  const cityOptions = [
    ...cities.map((city) => ({
      value: city.id,
      label: city.name,
    })),
    {
      value: 'new',
      label: t('addNewCity'),
    },
  ];

  return (
    <FormProvider {...formProps}>
      <StyledPaper elevation={2}>
        <Typography variant="h6" gutterBottom>
          {t('deliveryAddress')}
        </Typography>
        <form onSubmit={formProps.handleSubmit(handleSubmit)}>
          <StyledFormContainer>
            <FormSelect
              name="cityId"
              label={t('city')}
              placeholder={t('selectCity')}
              options={cityOptions}
              required
            />
            {showNewCityInput && (
              <FormInput
                name="newCityName"
                label={t('newCityName')}
                placeholder={t('enterCityName')}
              />
            )}
            <FormInput
              name="street"
              label={t('street')}
              placeholder={t('enterStreet')}
            />
            <StyledRowContainer>
              <FormInput
                name="building"
                label={t('building')}
                placeholder={t('buildingNumber')}
              />
              <FormInput
                name="apartment"
                label={t('apartment')}
                placeholder={t('apartmentNumber')}
              />
            </StyledRowContainer>
            <StyledRowContainer>
              <FormInput
                name="postalCode"
                label={t('postalCode')}
                placeholder={t('postalCodeOptional')}
              />
              <FormInput
                name="label"
                label={t('label')}
                placeholder={t('labelPlaceholder')}
              />
            </StyledRowContainer>
            <CheckboxInput
              name="isDefault"
              label={<Typography variant="body2">{t('setAsDefault')}</Typography>}
            />
            <StyledButtonsContainer>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={submitting || creatingCity}
                fullWidth
              >
                {(submitting || creatingCity) ? (
                  <CircularProgress size={20} />
                ) : (
                  t('saveAddress')
                )}
              </Button>
              {onCancel && (
                <Button
                  type="button"
                  variant="outlined"
                  onClick={onCancel}
                  fullWidth
                >
                  {t('cancel')}
                </Button>
              )}
            </StyledButtonsContainer>
          </StyledFormContainer>
        </form>
      </StyledPaper>
    </FormProvider>
  );
};

export default AddressForm;

