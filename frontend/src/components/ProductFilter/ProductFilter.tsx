'use client';

/**
 * Product Filter Component
 * 
 * Comprehensive filtering and sorting component for products.
 * 
 * Features:
 * - Multi-select category filter
 * - Favorites-only toggle
 * - Price range filter (slider + input fields)
 * - Sort by field (title, price, createdAt, updatedAt)
 * - Sort order (ascending/descending)
 * - Reset all filters button
 * 
 * The component integrates with the product store to update filters
 * and trigger product fetching with new filter criteria.
 * 
 * @component
 * @example
 * ```tsx
 * <ProductFilter />
 * ```
 */

import React, { useEffect, useState, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  TextField,
  Button,
  Slider,
  Collapse,
  Divider,
} from '@mui/material';
import { useTranslations } from 'next-intl';
import { styled } from '@mui/material/styles';
import {
  StyledHeaderContainer,
  StyledDivider,
  StyledSectionDivider,
  StyledPriceRangeContainer,
  StyledSliderContainer,
  StyledPriceInputsContainer,
  StyledSortContainer,
  StyledFormControl,
  StyledFormControlSmall,
  StyledApplyFilterButton,
  StyledApplyFilterContainer,
} from './styled';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import categoryService from '@/api/category-services';
import { CategoryEntity } from '@shop/shared';

const FilterContainer = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  borderRadius: typeof theme.shape.borderRadius === 'number' ? theme.shape.borderRadius * 2 : 8,
  marginBottom: theme.spacing(3),
}));

const FilterSection = styled(Box)(({ theme }) => ({
  marginBottom: theme.spacing(3),
  '&:last-child': {
    marginBottom: 0,
  },
}));

const SectionTitle = styled(Typography)(({ theme }) => ({
  fontWeight: 600,
  marginBottom: theme.spacing(2),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  cursor: 'pointer',
}));

const CategorySpecificForm = styled(Box)(({ theme }) => ({
  marginTop: theme.spacing(2),
  padding: theme.spacing(2),
  backgroundColor: theme.palette.grey[50],
  borderRadius: theme.shape.borderRadius,
}));

interface ProductFilterProps {
  onFilterChange: (filters: FilterState) => void;
  initialFilters?: Partial<FilterState>;
}

export interface FilterState {
  categoryIds: number[];
  favoritesOnly: boolean;
  priceFrom: number;
  priceTo: number;
  sortBy: 'title' | 'price' | 'createdAt' | 'updatedAt';
  sortOrder: 'asc' | 'desc';
}

const ProductFilter: React.FC<ProductFilterProps> = ({
  onFilterChange,
  initialFilters,
}) => {
  const t = useTranslations('filters');
  const [categories, setCategories] = useState<CategoryEntity[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCategoryFilters, setShowCategoryFilters] = useState(true);

  const [filters, setFilters] = useState<FilterState>({
    categoryIds: initialFilters?.categoryIds || [],
    favoritesOnly: initialFilters?.favoritesOnly || false,
    priceFrom: initialFilters?.priceFrom || 0,
    priceTo: initialFilters?.priceTo || 10000,
    sortBy: initialFilters?.sortBy || 'createdAt',
    sortOrder: initialFilters?.sortOrder || 'desc',
  });

  // Track if component is mounted to avoid calling onFilterChange on initial mount
  const isMountedRef = useRef(false);
  const prevFiltersRef = useRef<FilterState>(filters);

  // Update filters when initialFilters change (e.g., when category changes)
  useEffect(() => {
    if (initialFilters) {
      setFilters(prev => ({
        ...prev,
        categoryIds: initialFilters.categoryIds ?? prev.categoryIds,
        favoritesOnly: initialFilters.favoritesOnly ?? prev.favoritesOnly,
        priceFrom: initialFilters.priceFrom ?? prev.priceFrom,
        priceTo: initialFilters.priceTo ?? prev.priceTo,
        sortBy: initialFilters.sortBy ?? prev.sortBy,
        sortOrder: initialFilters.sortOrder ?? prev.sortOrder,
      }));
    }
  }, [initialFilters?.categoryIds, initialFilters?.favoritesOnly, initialFilters?.priceFrom, initialFilters?.priceTo, initialFilters?.sortBy, initialFilters?.sortOrder]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await categoryService.getCategories();
        if (response?.data) {
          const categoriesList = Array.isArray(response.data)
            ? response.data
            : [response.data];
          setCategories(categoriesList);
        }
      } catch (error) {
        console.error('Error loading categories:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  // Don't call onFilterChange automatically on mount or filter changes
  // User must click "Apply Filter" button to trigger the API call
  // This prevents duplicate requests when component mounts

  const handleCategoryChange = (event: any) => {
    const value = event.target.value;
    setFilters((prev) => ({
      ...prev,
      categoryIds: typeof value === 'string' ? [] : value,
    }));
  };

  const handleFavoritesChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFilters((prev) => ({
      ...prev,
      favoritesOnly: event.target.checked,
    }));
  };

  const handlePriceFromChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(event.target.value);
    if (isNaN(value)) return;
    setFilters((prev) => ({
      ...prev,
      priceFrom: Math.max(0, Math.min(value, prev.priceTo || 10000)),
    }));
  };

  const handlePriceToChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(event.target.value);
    if (isNaN(value)) return;
    setFilters((prev) => ({
      ...prev,
      priceTo: Math.max(prev.priceFrom || 0, value),
    }));
  };

  const handlePriceRangeChange = (_event: Event, newValue: number | number[]) => {
    if (Array.isArray(newValue)) {
      setFilters((prev) => ({
        ...prev,
        priceFrom: newValue[0],
        priceTo: newValue[1],
      }));
    }
  };

  const handleSortByChange = (event: any) => {
    setFilters((prev) => ({
      ...prev,
      sortBy: event.target.value,
    }));
  };

  const handleSortOrderChange = (event: any) => {
    setFilters((prev) => ({
      ...prev,
      sortOrder: event.target.value,
    }));
  };

  const handleReset = () => {
    const resetFilters: FilterState = {
      categoryIds: [],
      favoritesOnly: false,
      priceFrom: 0,
      priceTo: 10000,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    };
    setFilters(resetFilters);
  };

  const maxPrice = 10000;
  const minPrice = 0;

  // Ensure priceTo is at least priceFrom
  const safePriceTo = Math.max(filters.priceFrom || 0, filters.priceTo || maxPrice);
  const safePriceFrom = Math.min(filters.priceFrom || 0, safePriceTo);

  return (
    <FilterContainer elevation={2}>
      <StyledHeaderContainer>
        <Typography variant="h6" component="h2">
          {t('title')}
        </Typography>
        <Button size="small" onClick={handleReset} variant="outlined">
          {t('reset')}
        </Button>
      </StyledHeaderContainer>

      <StyledDivider />

      {/* Categories Multi-Select */}
      <FilterSection>
        <SectionTitle
          onClick={() => setShowCategoryFilters(!showCategoryFilters)}
        >
          {t('categories')}
          {showCategoryFilters ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </SectionTitle>
        <Collapse in={showCategoryFilters}>
          <FormControl fullWidth>
            <InputLabel id="categories-label">{t('selectCategories')}</InputLabel>
            <Select
              labelId="categories-label"
              id="categories-select"
              multiple
              value={filters.categoryIds}
              onChange={handleCategoryChange}
              label={t('selectCategories')}
              renderValue={(selected) => {
                if (selected.length === 0) return t('allCategories');
                if (selected.length === 1) {
                  const category = categories.find((c) => c.id === selected[0]);
                  return category?.title || '';
                }
                return t('categoriesSelected', { count: selected.length });
              }}
            >
              {loading ? (
                <MenuItem disabled>{t('loading')}</MenuItem>
              ) : (
                categories.map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.title}
                  </MenuItem>
                ))
              )}
            </Select>
          </FormControl>

          {/* Category Specific Filter Form */}
          {filters.categoryIds.length > 0 && (
            <CategorySpecificForm>
              <Typography variant="subtitle2" gutterBottom>
                {t('categorySpecificFilters')}
              </Typography>
              
              {/* Price Range */}
              <StyledPriceRangeContainer>
                <Typography variant="body2" gutterBottom>
                  {t('priceRange')} ${safePriceFrom} - ${safePriceTo}
                </Typography>
                <StyledSliderContainer>
                  <Slider
                    value={[safePriceFrom, safePriceTo]}
                    onChange={handlePriceRangeChange}
                    valueLabelDisplay="auto"
                    min={minPrice}
                    max={maxPrice}
                    step={10}
                  />
                </StyledSliderContainer>
                <StyledPriceInputsContainer>
                  <TextField
                    label={t('minPrice')}
                    type="number"
                    value={safePriceFrom}
                    onChange={handlePriceFromChange}
                    size="small"
                    inputProps={{ min: minPrice, max: maxPrice }}
                  />
                  <TextField
                    label={t('maxPrice')}
                    type="number"
                    value={safePriceTo}
                    onChange={handlePriceToChange}
                    size="small"
                    inputProps={{ min: minPrice, max: maxPrice }}
                  />
                </StyledPriceInputsContainer>
              </StyledPriceRangeContainer>
            </CategorySpecificForm>
          )}
        </Collapse>
      </FilterSection>

      <StyledSectionDivider />

      {/* Favorites Checkbox */}
      <FilterSection>
        <FormControlLabel
          control={
            <Checkbox
              checked={filters.favoritesOnly}
              onChange={handleFavoritesChange}
            />
          }
          label={t('showOnlyFavorites')}
        />
      </FilterSection>

      <StyledSectionDivider />

      {/* Sorting */}
      <FilterSection>
        <Typography variant="subtitle2" gutterBottom>
          {t('sortBy')}
        </Typography>
        <StyledSortContainer>
          <StyledFormControl size="small">
            <InputLabel id="sort-by-label">{t('sortBy')}</InputLabel>
            <Select
              labelId="sort-by-label"
              id="sort-by-select"
              value={filters.sortBy}
              onChange={handleSortByChange}
              label={t('sortBy')}
            >
              <MenuItem value="title">{t('sortOptions.title')}</MenuItem>
              <MenuItem value="price">{t('sortOptions.price')}</MenuItem>
              <MenuItem value="createdAt">{t('sortOptions.dateCreated')}</MenuItem>
              <MenuItem value="updatedAt">{t('sortOptions.dateUpdated')}</MenuItem>
            </Select>
          </StyledFormControl>

          <StyledFormControlSmall size="small">
            <InputLabel id="sort-order-label">{t('order')}</InputLabel>
            <Select
              labelId="sort-order-label"
              id="sort-order-select"
              value={filters.sortOrder}
              onChange={handleSortOrderChange}
              label={t('order')}
            >
              <MenuItem value="asc">{t('sortOrder.ascending')}</MenuItem>
              <MenuItem value="desc">{t('sortOrder.descending')}</MenuItem>
            </Select>
          </StyledFormControlSmall>
        </StyledSortContainer>
      </FilterSection>

      <StyledApplyFilterContainer>
        <StyledApplyFilterButton
          variant="contained"
          color="primary"
          onClick={() => onFilterChange(filters)}
        >
          {t('applyFilter')}
        </StyledApplyFilterButton>
      </StyledApplyFilterContainer>
    </FilterContainer>
  );
};

export default ProductFilter;

