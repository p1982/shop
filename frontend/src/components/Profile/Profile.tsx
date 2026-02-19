'use client';

import React, { useEffect } from 'react';
import { useRouter } from '@/i18n/routing';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  Box,
  Typography,
  Button,
  Avatar,
  Paper,
  CircularProgress,
  Divider,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import LockIcon from '@mui/icons-material/Lock';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ProductSlider from '@/components/ProductSlider/ProductSlider';
import useFavoriteStore from '@/store/favorite/favorite-store';
import useUserStore from '@/store/user/user-store';
import { sessionStorage } from '@/store/user/session-storage';
import { ProductEntity } from '@shop/shared';
import { generateSlug } from '@/utils/generateSlug';
import { SectionContainer, SectionTitle } from '@/components/LatestProductsSection/styled';
import {
  StyledContainer,
  StyledLoadingContainer,
  StyledPaper,
  StyledProfileHeader,
  StyledProfileAvatar,
  StyledProfileInfo,
  StyledRoleTypography,
  StyledDivider,
  StyledButtonsContainer,
  StyledFavoritesHeader,
  StyledLoadingBox,
  StyledEmptyTypography,
} from './styled';

const Profile = () => {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string;
  const t = useTranslations('profile');

  const { favorites, favoriteIds, fetchFavorites, loading: favoritesLoading } = useFavoriteStore();
  const { logout } = useUserStore();

  const user = sessionStorage.getUser();

  useEffect(() => {
    if (user) {
      fetchFavorites();
    }
  }, [user, fetchFavorites]);

  const favoriteProducts = favoriteIds
    .map((id: number) => favorites[id])
    .filter(Boolean) as ProductEntity[];

  const handleProductClick = (product: ProductEntity) => {
    if (!product.title) return;
    const slug = generateSlug(product.title);
    const encodedProductName = encodeURIComponent(product.title);
    // Router from next-intl automatically adds locale prefix
    router.push(`/product/${slug}?product=${encodedProductName}`);
  };

  const handleUpdateProfile = () => {
    // Router from next-intl automatically adds locale prefix
    router.push('/profile/update-profile');
  };

  const handleChangePassword = () => {
    // Router from next-intl automatically adds locale prefix
    router.push('/profile/change-password');
  };

  const handleDeleteProfile = () => {
    if (window.confirm(t('deleteConfirm'))) {
      // TODO: Implement delete profile API call
      logout();
      // Router from next-intl automatically adds locale prefix
      router.push('/');
    }
  };

  if (!user) {
    return (
      <StyledLoadingContainer>
        <Typography variant="h4" gutterBottom>
          {t('signInRequired')}
        </Typography>
        <Button variant="contained" onClick={() => router.push('/signin')}>
          {t('signIn')}
        </Button>
      </StyledLoadingContainer>
    );
  }

  return (
    <StyledContainer>
      <StyledPaper elevation={3}>
        <StyledProfileHeader>
          <StyledProfileAvatar bgcolor="primary.main">
            {user.name ? user.name.charAt(0).toUpperCase() : user.email?.charAt(0).toUpperCase()}
          </StyledProfileAvatar>
          <StyledProfileInfo>
            <Typography variant="h4" gutterBottom>
              {user.name || t('user')}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {user.email}
            </Typography>
            <StyledRoleTypography variant="body2" color="text.secondary">
              {t('role')} {user.role || 'customer'}
            </StyledRoleTypography>
          </StyledProfileInfo>
        </StyledProfileHeader>

        <StyledDivider />

        <StyledButtonsContainer>
          <Button
            variant="outlined"
            fullWidth
            startIcon={<EditIcon />}
            onClick={handleUpdateProfile}
          >
            {t('updateProfile')}
          </Button>
          <Button
            variant="outlined"
            fullWidth
            startIcon={<LockIcon />}
            onClick={handleChangePassword}
          >
            {t('changePassword')}
          </Button>
          <Button
            variant="outlined"
            color="error"
            fullWidth
            startIcon={<DeleteForeverIcon />}
            onClick={handleDeleteProfile}
          >
            {t('deleteProfile')}
          </Button>
        </Box>
      </StyledPaper>

      <SectionContainer>
        <StyledFavoritesHeader>
          <FavoriteIcon color="error" />
          <SectionTitle variant="h2">{t('favoriteProducts')}</SectionTitle>
        </StyledFavoritesHeader>
        {favoritesLoading ? (
          <StyledLoadingBox>
            <CircularProgress />
          </StyledLoadingBox>
        ) : favoriteProducts.length > 0 ? (
          <ProductSlider
            products={favoriteProducts}
            onProductClick={handleProductClick}
            slidesPerView={4}
            spaceBetween={20}
            autoplay={false}
          />
        ) : (
          <StyledEmptyTypography variant="body1">
            {t('noFavorites')}
          </StyledEmptyTypography>
        )}
      </SectionContainer>
    </StyledContainer>
  );
};

export default Profile;

