'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Box } from '@mui/material';
import { useTranslations } from 'next-intl';
import { StyledSkeleton, StyledErrorContainer } from './styled';

interface LazyImageProps {
  src: string;
  alt: string;
  width?: string | number;
  height?: string | number;
  aspectRatio?: string;
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  className?: string;
  style?: React.CSSProperties;
  placeholder?: React.ReactNode;
  onLoad?: () => void;
  onError?: () => void;
}

/**
 * LazyImage Component
 * 
 * A lazy-loading image component with placeholder skeleton.
 * Images are loaded only when they enter the viewport.
 * 
 * @component
 * @example
 * ```tsx
 * <LazyImage
 *   src="/image.jpg"
 *   alt="Product image"
 *   height={150}
 *   aspectRatio="1"
 * />
 * ```
 */
const LazyImage: React.FC<LazyImageProps> = ({
  src,
  alt,
  width = '100%',
  height = '100%',
  aspectRatio,
  objectFit = 'cover',
  className,
  style,
  placeholder,
  onLoad,
  onError,
}) => {
  const t = useTranslations('products');
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: '50px', // Start loading 50px before entering viewport
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setHasError(true);
    setIsLoaded(false);
    onError?.();
  };

  const containerStyle: React.CSSProperties = {
    width,
    height: aspectRatio ? undefined : height,
    aspectRatio,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#f5f5f5',
    ...style,
  };

  const imageStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit,
    opacity: isLoaded ? 1 : 0,
    transition: 'opacity 0.3s ease-in-out',
  };

  const defaultPlaceholder = (
    <StyledSkeleton
      variant="rectangular"
      width="100%"
      height="100%"
      animation="wave"
    />
  );

  return (
    <Box ref={containerRef} style={containerStyle} className={className}>
      {/* Placeholder/Skeleton */}
      {!isLoaded && !hasError && (placeholder || defaultPlaceholder)}

      {/* Image */}
      {isInView && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={handleLoad}
          onError={handleError}
          style={imageStyle}
        />
      )}

      {/* Error fallback */}
      {hasError && (
        <StyledErrorContainer>
          {t('noImage')}
        </StyledErrorContainer>
      )}
    </Box>
  );
};

export default LazyImage;
