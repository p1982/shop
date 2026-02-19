'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from '@/i18n/routing';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  Typography,
  Button,
  Paper,
  CircularProgress,
  Divider,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Snackbar,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import useCartStore from '@/store/cart/cart-store';
import { CartItemEntity, ProductEntity } from '@shop/shared';
import { generateSlug } from '@/utils/generateSlug';
import orderService from '@/api/order-service';
import AddressForm from '../AddressForm/AddressForm';
import { sessionStorage } from '@/store/user/session-storage';
import {
  StyledLoadingContainer,
  StyledEmptyContainer,
  StyledEmptyIcon,
  StyledEmptyDescription,
  StyledContentContainer,
  StyledHeaderContainer,
  StyledHeaderIcon,
  StyledProductImage,
  StyledProductInfo,
  StyledProductTitle,
  StyledQuantityContainer,
  StyledQuantityTypography,
  StyledSummaryContainer,
  StyledSummaryPaper,
  StyledSummaryHeader,
  StyledSummaryDivider,
  StyledSummaryButtons,
  StyledAlert,
} from './styled';

const Cart = () => {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string;
  const t = useTranslations('cart');

  const {
    cart,
    items,
    itemIds,
    loading,
    total,
    itemCount,
    fetchCart,
    updateItem,
    removeItem,
    clearCart,
  } = useCartStore();

  const [confirming, setConfirming] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const handleQuantityChange = async (itemId: number, currentQuantity: number, delta: number) => {
    const newQuantity = currentQuantity + delta;
    if (newQuantity < 1) {
      return;
    }
    try {
      await updateItem(itemId, newQuantity);
    } catch (error) {
      setSnackbar({
        open: true,
        message: t('messages.updateQuantityError'),
        severity: 'error',
      });
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    try {
      await removeItem(itemId);
      setSnackbar({
        open: true,
        message: t('messages.itemRemoved'),
        severity: 'success',
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: t('messages.removeItemError'),
        severity: 'error',
      });
    }
  };

  const handleClearCart = async () => {
    if (window.confirm(t('messages.clearCartConfirm'))) {
      try {
        await clearCart();
        setSnackbar({
          open: true,
          message: t('messages.cartCleared'),
          severity: 'success',
        });
      } catch (error) {
        setSnackbar({
          open: true,
          message: t('messages.clearCartError'),
          severity: 'error',
        });
      }
    }
  };

  const handleAddressSubmit = (addressId: number) => {
    setSelectedAddressId(addressId);
    setShowAddressForm(false);
    handleConfirmOrderWithAddress(addressId);
  };

  const handleConfirmOrder = async () => {
    if (itemCount === 0) {
      setSnackbar({
        open: true,
        message: t('messages.cartEmpty'),
        severity: 'error',
      });
      return;
    }

    // Show address form if no address is selected
    if (!selectedAddressId) {
      setShowAddressForm(true);
      return;
    }

    handleConfirmOrderWithAddress(selectedAddressId);
  };

  const handleConfirmOrderWithAddress = async (addressId: number | null) => {
    setConfirming(true);
    try {
      const user = sessionStorage.getUser();
      if (!user || !user.email) {
        throw new Error('User not authenticated');
      }

      await orderService.confirmOrder(addressId || undefined);
      setSnackbar({
        open: true,
        message: t('messages.orderConfirmed'),
        severity: 'success',
      });
      await clearCart();
      setTimeout(() => {
        // Router from next-intl automatically adds locale prefix
        router.push('/');
      }, 2000);
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error?.response?.data?.error?.message || t('messages.confirmOrderError'),
        severity: 'error',
      });
    } finally {
      setConfirming(false);
    }
  };

  const handleProductClick = (product: ProductEntity) => {
    if (!product.title) return;
    const slug = generateSlug(product.title);
    const encodedProductName = encodeURIComponent(product.title);
    // Router from next-intl automatically adds locale prefix
    router.push(`/product/${slug}?product=${encodedProductName}`);
  };

  if (loading && !cart) {
    return (
      <StyledLoadingContainer>
        <CircularProgress />
      </StyledLoadingContainer>
    );
  }

  if (!cart || itemIds.length === 0) {
    return (
      <StyledEmptyContainer>
        <StyledEmptyIcon color="text.secondary" />
        <Typography variant="h4" gutterBottom>
          {t('empty.title')}
        </Typography>
        <StyledEmptyDescription variant="body1" color="text.secondary">
          {t('empty.description')}
        </StyledEmptyDescription>
        <Button variant="contained" onClick={() => router.push('/')}>
          {t('empty.goToCatalog')}
        </Button>
      </StyledEmptyContainer>
    );
  }

  const cartItems = itemIds.map((id: number) => items[id]).filter(Boolean) as CartItemEntity[];

  return (
    <StyledContentContainer>
      <StyledHeaderContainer>
        <StyledHeaderIcon color="primary" />
        <Typography variant="h4">{t('title')}</Typography>
        <Typography variant="body1" color="text.secondary">
          ({itemCount} {itemCount === 1 ? t('itemCount.one') : t('itemCount.many')})
        </Typography>
      </StyledHeaderContainer>

      {showAddressForm && (
        <AddressForm
          onSubmit={handleAddressSubmit}
          onCancel={() => setShowAddressForm(false)}
        />
      )}

      <TableContainer component={Paper} elevation={3}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('table.product')}</TableCell>
              <TableCell align="center">{t('table.price')}</TableCell>
              <TableCell align="center">{t('table.quantity')}</TableCell>
              <TableCell align="right">{t('table.total')}</TableCell>
              <TableCell align="center">{t('table.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {cartItems.map((item) => {
              const product = (item as any).product as any;
              const itemTotal = (product?.price || 0) * item.quantity;

              return (
                <TableRow key={item.id}>
                  <TableCell>
                    <StyledProductInfo>
                      {product?.images?.[0]?.url && (
                        <StyledProductImage
                          component="img"
                          src={product.images[0].url}
                          alt={product.title}
                          onClick={() => product && handleProductClick(product)}
                        />
                      )}
                      <Box>
                        <StyledProductTitle
                          variant="body1"
                          onClick={() => product && handleProductClick(product)}
                        >
                          {product?.title || t('table.unknownProduct')}
                        </StyledProductTitle>
                        {product?.category?.title && (
                          <Typography variant="body2" color="text.secondary">
                            {product.category.title}
                          </Typography>
                        )}
                      </Box>
                    </StyledProductInfo>
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="body1" fontWeight="bold">
                      {product?.price?.toFixed(2) || '0.00'} ₴
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <StyledQuantityContainer>
                      <IconButton
                        size="small"
                        onClick={() => handleQuantityChange(item.id, item.quantity, -1)}
                        disabled={loading}
                      >
                        <RemoveIcon />
                      </IconButton>
                      <StyledQuantityTypography variant="body1">
                        {item.quantity}
                      </StyledQuantityTypography>
                      <IconButton
                        size="small"
                        onClick={() => handleQuantityChange(item.id, item.quantity, 1)}
                        disabled={loading}
                      >
                        <AddIcon />
                      </IconButton>
                    </StyledQuantityContainer>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body1" fontWeight="bold">
                      {itemTotal.toFixed(2)} ₴
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      color="error"
                      onClick={() => handleRemoveItem(item.id)}
                      disabled={loading}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <StyledSummaryContainer>
        <StyledSummaryPaper elevation={3}>
          <StyledSummaryHeader>
            <Typography variant="h6">{t('summary.total')}</Typography>
            <Typography variant="h5" fontWeight="bold" color="primary">
              {total.toFixed(2)} ₴
            </Typography>
          </StyledSummaryHeader>
          <StyledSummaryDivider />
          <StyledSummaryButtons>
            <Button
              variant="contained"
              color="primary"
              size="large"
              fullWidth
              startIcon={confirming ? <CircularProgress size={20} /> : <CheckCircleIcon />}
              onClick={handleConfirmOrder}
              disabled={loading || confirming || itemCount === 0}
            >
              {confirming ? t('summary.confirming') : t('summary.confirmOrder')}
            </Button>
            <Button
              variant="outlined"
              color="error"
              size="medium"
              fullWidth
              startIcon={<DeleteIcon />}
              onClick={handleClearCart}
              disabled={loading || itemCount === 0}
            >
              {t('summary.clearCart')}
            </Button>
          </StyledSummaryButtons>
        </StyledSummaryPaper>
      </StyledSummaryContainer>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <StyledAlert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
        >
          {snackbar.message}
        </StyledAlert>
      </Snackbar>
    </StyledContentContainer>
  );
};

export default Cart;

