'use client';

/**
 * Cart Page Client Component
 * 
 * Client-side page component for cart page.
 * Contains all client-side logic and UI.
 * 
 * @component
 */
import React from 'react';
import MainContent from '@/components/Main/MainComponent';
import Header from '@/components/Header/Header';
import ReturnComponent from '@/components/Return/ReturnComponent';
import Cart from '@/components/Cart/Cart';
import { StyledPageContainer } from '@/components/common/styled';

const CartPageClient = () => {
  return (
    <MainContent>
      <StyledPageContainer>
        <Header />
        <ReturnComponent />
        <Cart />
      </StyledPageContainer>
    </MainContent>
  );
};

export default CartPageClient;
