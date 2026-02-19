'use client';

import React, { useEffect } from 'react';
import { Box, Typography, List, ListItem, ListItemText } from '@mui/material';
import { styled } from '@mui/material/styles';
import { useTranslations } from 'next-intl';
import useCategoryStore from '@/store/category/category-store';
import { CategoryEntity } from '@shop/shared';

const SectionContainer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(4, 3),
  backgroundColor: theme.palette.background.default,
}));

const SectionTitle = styled(Typography)(({ theme }) => ({
  textAlign: 'center',
  marginBottom: theme.spacing(3),
  fontWeight: 600,
  fontSize: '1.5rem',
}));

const CategoriesGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: theme.spacing(2),
  [theme.breakpoints.up('md')]: {
    gridTemplateColumns: 'repeat(3, 1fr)',
  },
}));

const CategoryList = styled(List)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
  padding: theme.spacing(2),
}));

const CategoryItem = styled(ListItem)(({ theme }) => ({
  padding: theme.spacing(0.5, 0),
  cursor: 'pointer',
  '&::before': {
    content: '"*"',
    marginRight: theme.spacing(1),
    color: theme.palette.primary.main,
  },
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
  },
}));

interface CategoriesSectionProps {
  onCategoryClick?: (category: CategoryEntity) => void;
  initialCategories?: CategoryEntity[];
}

const CategoriesSection: React.FC<CategoriesSectionProps> = ({ 
  onCategoryClick,
  initialCategories,
}) => {
  const t = useTranslations();
  const { categories, categoriesId, fetchCategories, loading, setCategories } = useCategoryStore();

  // Initialize store with server data if provided
  useEffect(() => {
    if (initialCategories && initialCategories.length > 0 && !categoriesId.length) {
      const categoriesMap = initialCategories.reduce((acc, cur) => {
        const categoryId = typeof cur.id === 'number' ? cur.id : Number(cur.id);
        acc[categoryId] = cur;
        return acc;
      }, {} as Record<number, CategoryEntity>);
      setCategories(categoriesMap);
    }
  }, [initialCategories, setCategories, categoriesId.length]);

  useEffect(() => {
    if (categoriesId.length === 0 && !loading && (!initialCategories || initialCategories.length === 0)) {
      fetchCategories();
    }
  }, [categoriesId.length, loading, fetchCategories, initialCategories]);

  // Use initial categories if store is empty, otherwise use store
  const categoriesArray = categoriesId.length > 0
    ? categoriesId.map(id => categories[id]).filter(Boolean)
    : (initialCategories || []);
  const itemsPerColumn = Math.ceil(categoriesArray.length / 3);
  const columns = [
    categoriesArray.slice(0, itemsPerColumn),
    categoriesArray.slice(itemsPerColumn, itemsPerColumn * 2),
    categoriesArray.slice(itemsPerColumn * 2),
  ].filter(column => column.length > 0);

  return (
    <SectionContainer>
      <SectionTitle variant="h2">{t('home.categories')}</SectionTitle>
      <CategoriesGrid>
        {columns.map((column, columnIndex) => (
          <CategoryList key={columnIndex}>
            {column.map((category) => (
              <CategoryItem
                key={category.id}
                onClick={() => onCategoryClick?.(category)}
              >
                <ListItemText primary={category.title} />
              </CategoryItem>
            ))}
          </CategoryList>
        ))}
      </CategoriesGrid>
    </SectionContainer>
  );
};

export default CategoriesSection;

