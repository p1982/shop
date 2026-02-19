'use client';

/**
 * Scroll to Top Component
 * 
 * Fixed floating button that appears when the user scrolls down more than 300px.
 * Clicking the button smoothly scrolls the page back to the top.
 * Positioned in the bottom-right corner of the screen.
 * 
 * Features:
 * - Only visible when scrolled down (300px threshold)
 * - Smooth scroll animation
 * - Responsive design (smaller on mobile)
 * 
 * @component
 * @example
 * ```tsx
 * <ScrollToTop />
 * ```
 */

import React, { useState, useEffect } from 'react';
import { Tooltip, Zoom } from '@mui/material';
import { useTranslations } from 'next-intl';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { ScrollToTopButton } from './styled';

const ScrollToTop: React.FC = () => {
  const t = useTranslations('common');
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      // Check if page is scrollable (has more content than viewport)
      const windowHeight = window.innerHeight || document.documentElement.clientHeight;
      const documentHeight = document.documentElement.scrollHeight || document.body.scrollHeight;
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
      
      // Show button only when:
      // 1. Page is scrollable (document height > viewport height)
      // 2. User has scrolled down (even a little bit)
      const isScrollable = documentHeight > windowHeight;
      const hasScrolled = scrollTop > 0;
      
      setIsVisible(isScrollable && hasScrolled);
    };

    // Set initial visibility after mount (with small delay to ensure DOM is ready)
    const timeoutId = setTimeout(toggleVisibility, 100);

    // Listen for scroll events on window
    window.addEventListener('scroll', toggleVisibility, { passive: true });
    // Also listen for resize to handle dynamic content
    window.addEventListener('resize', toggleVisibility, { passive: true });

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('scroll', toggleVisibility);
      window.removeEventListener('resize', toggleVisibility);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <Zoom in={isVisible} timeout={300} unmountOnExit={false}>
      <Tooltip title={t('scrollToTop')} placement="left" arrow>
        <ScrollToTopButton
          color="primary"
          aria-label={t('scrollToTop')}
          onClick={scrollToTop}
          size="medium"
        >
          <KeyboardArrowUpIcon />
        </ScrollToTopButton>
      </Tooltip>
    </Zoom>
  );
};

export default ScrollToTop;

