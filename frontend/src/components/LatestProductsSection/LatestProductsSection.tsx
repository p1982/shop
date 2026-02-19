'use client';

import React, { useEffect, useState } from 'react';
import { ProductEntity } from '@shop/shared';
import { useTranslations } from 'next-intl';
import { SectionContainer, SectionTitle } from './styled';
import productService from '@/api/product-services';
import ProductSlider from '../ProductSlider/ProductSlider';

interface LatestProductsSectionProps {
  onProductClick?: (product: ProductEntity) => void;
  limit?: number;
  initialProducts?: ProductEntity[];
}

const LatestProductsSection: React.FC<LatestProductsSectionProps> = ({
  onProductClick,
  initialProducts,
}) => {
  const t = useTranslations();
  const [latestProducts, setLatestProducts] = useState<ProductEntity[]>(initialProducts || []);

  useEffect(() => {
    if (initialProducts && initialProducts.length > 0) {
      setLatestProducts(initialProducts);
      return;
    }

    const fetchLatestProducts = async () => {
      const response = await productService.getProducts(undefined, { params: { limit: 5, sortBy: 'createdAt', sortOrder: 'desc' } });
      if (response?.data) {
        // Check if response is paginated (has nested 'data' property)
        if ('data' in response.data && Array.isArray((response.data as { data: ProductEntity[] }).data)) {
          const paginatedData = response.data as { data: ProductEntity[]; total: number; page: number; limit: number; totalPages: number };
          setLatestProducts(paginatedData.data ?? []);
        } else if (Array.isArray(response.data)) {
          // Fallback for non-paginated response
          setLatestProducts(response.data as ProductEntity[]);
        }
      }
    };
    fetchLatestProducts();
  }, [initialProducts]);

  return (
    <SectionContainer>
      <SectionTitle variant="h2">{t('home.latestProducts')}</SectionTitle>
      <ProductSlider
        products={latestProducts}
        onProductClick={onProductClick}
        slidesPerView={4}
        spaceBetween={20}
        autoplay={true}
      />
    </SectionContainer>
  );
};

export default LatestProductsSection;

