'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useRouter } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { Typography, CircularProgress, Button, Paper, Grid, IconButton, Snackbar } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import Header from '@/components/Header/Header';
import ReturnComponent from '@/components/Return/ReturnComponent';
import LazyImage from '@/components/LazyImage/LazyImage';
import useProductStore from '@/store/product/product-store';
import useCategoryStore from '@/store/category/category-store';
import useFavoriteStore from '@/store/favorite/favorite-store';
import useCartStore from '@/store/cart/cart-store';
import { ProductEntity, CategoryEntity } from '@shop/shared';
import productService from '@/api/product-services';
import categoryService from '@/api/category-services';
import { generateSlug } from '@/utils/generateSlug';
import {
  StyledLoadingContainer,
  StyledErrorContainer,
  StyledPageContainer,
  StyledContentContainer,
  StyledGridContainer,
  StyledMainImagePaper,
  StyledPlaceholderPaper,
  StyledThumbnailContainer,
  StyledThumbnailPaper,
  StyledCategoryButton,
  StyledProductHeader,
  StyledPriceTypography,
  StyledDescriptionTypography,
  StyledAddToCartButton,
  StyledProductIdContainer,
  StyledAlert,
} from './styled';

const ProductDetail = () => {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const t = useTranslations();
  const tProduct = useTranslations('productDetail');
  const slug = params.slug as string;
  const categoryName = searchParams.get('category');
  const productName = searchParams.get('product');

  const { product, setProduct } = useProductStore();
  const { category, setCategory } = useCategoryStore();
  const { isFavorite, toggleFavorite, checkFavorite } = useFavoriteStore();
  const { addItem, loading: cartLoading } = useCartStore();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    const loadProductData = async () => {
      if (!productName) {
        setError(tProduct('productNameRequired'));
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Fetch all products and find by name
        const productResponse = await productService.getProducts();

        if (productResponse?.data) {
          let foundProduct: ProductEntity | null = null;

          // Handle paginated response (ProductSearchResponse always returns paginated data)
          if ('data' in productResponse.data && Array.isArray((productResponse.data as { data: ProductEntity[] }).data)) {
            const paginatedData = productResponse.data as { data: ProductEntity[] };
            foundProduct = paginatedData.data.find(
              (prod: ProductEntity) => prod.title === productName
            ) || null;
          } else if (Array.isArray(productResponse.data)) {
            // Fallback: if data is directly an array
            foundProduct = productResponse.data.find(
              (prod: ProductEntity) => prod.title === productName
            ) || null;
          }

          if (!foundProduct) {
            setError('Product not found');
            setLoading(false);
            return;
          }

          setProduct(foundProduct);

          // Check if product is in favorites
          if (foundProduct.id) {
            const productId = typeof foundProduct.id === 'number' ? foundProduct.id : Number(foundProduct.id);
            await checkFavorite(productId);
          }

          // Load category if categoryName is provided
          if (categoryName) {
            const categoryResponse = await categoryService.getCategories();
            if (categoryResponse?.data) {
              let foundCategory: CategoryEntity | null = null;
              if (Array.isArray(categoryResponse.data)) {
                foundCategory = categoryResponse.data.find(
                  (cat: CategoryEntity) => cat.title === categoryName
                ) || null;
              } else {
                const singleCategory = categoryResponse.data as CategoryEntity;
                foundCategory = singleCategory.title === categoryName ? singleCategory : null;
              }
              if (foundCategory) {
                setCategory(foundCategory);
              }
            }
          }
        } else {
          setError(tProduct('productNotFound'));
        }
      } catch (err) {
        console.error('Error loading product:', err);
        setError(tProduct('failedToLoadProduct'));
      } finally {
        setLoading(false);
      }
    };

    loadProductData();
  }, [productName, categoryName, setProduct, setCategory, checkFavorite]);

  const handleSearch = (query: string) => {
    // TODO: Implement search functionality
    console.log('Search:', query);
  };

  const handleProfileClick = () => {
    // Router from next-intl automatically adds locale prefix
    router.push('/profile');
  };

  const handleCategoryClick = () => {
    if (category && category.title) {
      const categorySlug = generateSlug(category.title);
      const encodedCategoryName = encodeURIComponent(category.title);
      // Router from next-intl automatically adds locale prefix
      router.push(`/category/${categorySlug}?name=${encodedCategoryName}`);
    }
  };

  const handleToggleFavorite = async () => {
    if (!product?.id) return;
    try {
      const productId = typeof product.id === 'number' ? product.id : Number(product.id);
      await toggleFavorite(productId);
      setSnackbar({
        open: true,
        message: isFavorite(productId) ? tProduct('removedFromFavorites') : tProduct('addedToFavorites'),
        severity: 'success',
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: tProduct('failedToUpdateFavorites'),
        severity: 'error',
      });
    }
  };

  const handleAddToCart = async () => {
    if (!product?.id) return;
    try {
      const productId = typeof product.id === 'number' ? product.id : Number(product.id);
      await addItem(productId, 1);
      setSnackbar({
        open: true,
        message: tProduct('productAddedToCart'),
        severity: 'success',
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: tProduct('failedToAddToCart'),
        severity: 'error',
      });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const productImages = (product as any)?.images || [];
  const mainImage = productImages[selectedImageIndex];

  if (loading) {
    return (
      <StyledLoadingContainer>
        <CircularProgress />
      </StyledLoadingContainer>
    );
  }

  if (error || !product) {
    return (
      <StyledErrorContainer>
        <ReturnComponent />
        <Typography variant="h4" color="error" gutterBottom>
          {error || tProduct('productNotFound')}
        </Typography>
        <Typography variant="body1">
          {tProduct('productNotFoundDescription')}
        </Typography>
      </StyledErrorContainer>
    );
  }

  return (
    <StyledPageContainer>
      <Header onSearch={handleSearch} onProfileClick={handleProfileClick} />
      <StyledContentContainer>
        <ReturnComponent />
        <StyledGridContainer container spacing={4}>
          {/* Product Images */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Box>
              {mainImage ? (
                <StyledMainImagePaper elevation={3}>
                  <LazyImage
                    src={mainImage.imgUrl}
                    alt={mainImage.alt || product.title}
                    width="100%"
                    height="100%"
                    objectFit="cover"
                  />
                </StyledMainImagePaper>
              ) : (
                <StyledPlaceholderPaper elevation={3}>
                  <Typography variant="body2" color="text.secondary">
                    {t('products.noImageAvailable')}
                  </Typography>
                </StyledPlaceholderPaper>
              )}

              {/* Thumbnail Gallery */}
              {productImages.length > 1 && (
                <StyledThumbnailContainer>
                  {productImages.map((image: any, index: number) => (
                    <StyledThumbnailPaper
                      key={image.id || index}
                      elevation={1}
                      onClick={() => setSelectedImageIndex(index)}
                      selected={selectedImageIndex === index}
                    >
                      <LazyImage
                        src={image.imgUrl}
                        alt={image.alt || `${product.title} - ${index + 1}`}
                        width="100%"
                        height="100%"
                        objectFit="cover"
                      />
                    </StyledThumbnailPaper>
                  ))}
                </StyledThumbnailContainer>
              )}
            </Box>
          </Grid>

          {/* Product Details */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Box>
              {category && (
                <StyledCategoryButton
                  variant="text"
                  onClick={handleCategoryClick}
                >
                  {category.title}
                </StyledCategoryButton>
              )}
              <StyledProductHeader>
                <Typography variant="h3">
                  {product.title}
                </Typography>
                <IconButton
                  onClick={handleToggleFavorite}
                  color={product?.id && isFavorite(typeof product.id === 'number' ? product.id : Number(product.id)) ? 'error' : 'default'}
                  aria-label={tProduct('addToFavorites')}
                  size="large"
                >
                  {product?.id && isFavorite(typeof product.id === 'number' ? product.id : Number(product.id)) ? (
                    <FavoriteIcon />
                  ) : (
                    <FavoriteBorderIcon />
                  )}
                </IconButton>
              </StyledProductHeader>
              <StyledPriceTypography
                variant="h4"
                color="primary"
                gutterBottom
              >
                ${product.price}
              </StyledPriceTypography>
              <StyledDescriptionTypography variant="body1" paragraph>
                {product.description || t('products.noDescriptionAvailable')}
              </StyledDescriptionTypography>
              <StyledAddToCartButton
                variant="contained"
                size="large"
                startIcon={<ShoppingCartIcon />}
                onClick={handleAddToCart}
                disabled={cartLoading}
              >
                {cartLoading ? tProduct('adding') : tProduct('addToCart')}
              </StyledAddToCartButton>
              <StyledProductIdContainer>
                <Typography variant="body2" color="text.secondary">
                  {tProduct('productId')} {product.id}
                </Typography>
              </StyledProductIdContainer>
            </Box>
          </Grid>
        </StyledGridContainer>
      </StyledContentContainer>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <StyledAlert onClose={handleCloseSnackbar} severity={snackbar.severity}>
          {snackbar.message}
        </StyledAlert>
      </Snackbar>
    </StyledPageContainer>
  );
};

export default ProductDetail;

