'use client';

import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Autoplay } from 'swiper/modules';
import { useTranslations } from 'next-intl';
import { ProductEntity } from '@shop/shared';
import { ProductContent, ProductDescription, ProductImage, ProductTitle } from '../LatestProductsSection/styled';
import LazyImage from '../LazyImage/LazyImage';
import { StyledProductCard, StyledImageTypography } from './styled';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/pagination';

interface ProductSliderProps {
  products: ProductEntity[];
  onProductClick?: (product: ProductEntity) => void;
  slidesPerView?: number;
  spaceBetween?: number;
  autoplay?: boolean;
}

const ProductSlider: React.FC<ProductSliderProps> = ({
  products,
  onProductClick,
  slidesPerView = 4,
  spaceBetween = 20,
  autoplay = true,
}) => {
  if (!products || products.length === 0) {
    return null;
  }

  return (
    <Swiper
      modules={[Pagination, Autoplay]}
      spaceBetween={spaceBetween}
      slidesPerView={slidesPerView}
      pagination={{ clickable: true }}
      autoplay={autoplay ? {
        delay: 3000,
        disableOnInteraction: false,
      } : false}
      breakpoints={{
        320: {
          slidesPerView: 1,
          spaceBetween: 10,
        },
        640: {
          slidesPerView: 2,
          spaceBetween: 15,
        },
        768: {
          slidesPerView: 3,
          spaceBetween: 20,
        },
        1024: {
          slidesPerView: slidesPerView,
          spaceBetween: spaceBetween,
        },
      }}
      style={{
        paddingBottom: '40px',
      }}
    >
      {products.map((product, index) => {
        const productId = product?.id ?? `product-${index}`;
        return (
          <SwiperSlide 
            key={productId}
            style={{
              height: 'auto',
              display: 'flex',
            }}
          >
            <StyledProductCard 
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
              </ProductContent>
            </StyledProductCard>
          </SwiperSlide>
        );
      })}
    </Swiper>
  );
};

export default ProductSlider;

