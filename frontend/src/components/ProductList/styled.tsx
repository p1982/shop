'use client';
import React, { useEffect } from 'react';
import AnimalCard from './AnimalCard';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getAnimals } from '../../store/slices/animalSlice';
import { Grid, Typography } from '@mui/material';
import LoadingSkeleton from '../LoadingSkeleton/LoadingSkeleton';

const AnimalList = () => {
  const dispatch = useAppDispatch();
  const products = useAppSelector(animalsSelector);
  const productsId = useAppSelector(animalsIdSelector);
  const loading = useAppSelector(animalsLoadingSelector);

  useEffect(() => {
    dispatch(getAnimals());
  }, [dispatch]);

  const handleToggleFavorite = (id: number) => {
    // eslint-disable-next-line no-console
    console.log(`Toggled favorite for animal with ID: ${id}`);
  };
  if (loading) return <LoadingSkeleton />;
  if (!animalsId.length) {
    return (
      <Typography variant="h2">
        0 результатів. Ви можете змінити фільтри і спробувати ще раз.
      </Typography>
    );
  }
  return (
    <Grid container spacing={3}>
      {animalsId.map((id: number) => {
        return (
          <AnimalCard
            key={id}
            {...animals[id]}
            onToggleFavorite={handleToggleFavorite}
          />
        );
      })}
    </Grid>
  );
};

export default AnimalList;
