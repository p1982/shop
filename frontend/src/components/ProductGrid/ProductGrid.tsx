'use client';

import React from 'react';
import { Box, Pagination, Typography } from '@mui/material';
import { useTranslations } from 'next-intl';
import { ProductEntity } from '@shop/shared';
import { ProductContent, ProductDescription, ProductImage, ProductTitle, ProductsGrid } from '../LatestProductsSection/styled';
import LazyImage from '../LazyImage/LazyImage';
import {
  StyledEmptyTypography,
  StyledProductCard,
  StyledImageTypography,
  StyledPriceTypography,
  StyledPaginationContainer,
} from './styled';

interface ProductGridProps {
  products: ProductEntity[];
  onProductClick?: (product: ProductEntity) => void;
  page: number;
  totalPages: number;
  onPageChange: (event: React.ChangeEvent<unknown>, value: number) => void;
  loading?: boolean;
}

const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  onProductClick,
  page,
  totalPages,
  onPageChange,
  loading = false,
}) => {
  const t = useTranslations('products');

  if (!products || products.length === 0) {
    return (
      <StyledEmptyTypography variant="body1">
        {t('products.noProductsFound')}
      </StyledEmptyTypography>
    );
  }

  return (
    <Box>
      <ProductsGrid>
        {products.map((product, index) => {
          const productId = product?.id ?? `product-${index}`;
          return (
            <StyledProductCard
              key={productId}
              onClick={() => onProductClick?.(product)}
            >
              <ProductImage>
                {(product as any).images && Array.isArray((product as any).images) && (product as any).images.length > 0 ? (
                  <LazyImage
                    src={(product as any).images[0].imgUrl}
                    alt={(product as any).images[0].alt || product.title}
                    width="100%"
                    height="100%"
                    objectFit="cover"
                    style={{
                      borderRadius: 'inherit',
                    }}
                  />
                ) : (
                  <StyledImageTypography variant="body2">
                    {t('products.image')}
                  </StyledImageTypography>
                )}
              </ProductImage>
              <ProductContent>
                <ProductTitle variant="h6">{product.title}</ProductTitle>
                <ProductDescription variant="body2">
                  {product.description || t('products.noDescription')}
                </ProductDescription>
                <StyledPriceTypography variant="h6" color="primary">
                  {typeof product.price === 'number' 
                    ? product.price.toFixed(2) 
                    : (typeof product.price === 'string' 
                      ? parseFloat(product.price).toFixed(2) 
                      : '0.00')} ₴
                </StyledPriceTypography>
              </ProductContent>
            </StyledProductCard>
          );
        })}
      </ProductsGrid>
      {totalPages > 1 && (
        <StyledPaginationContainer>
          <Pagination
            count={totalPages}
            page={page}
            onChange={onPageChange}
            color="primary"
            size="large"
            disabled={loading}
            showFirstButton
            showLastButton
          />
        </StyledPaginationContainer>
      )}
    </Box>
  );
};

export default ProductGrid;

