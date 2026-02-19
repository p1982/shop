'use client';

/**
 * WhatsApp Component
 * 
 * Fixed floating button component for WhatsApp communication.
 * Positioned in the bottom-left corner of the screen.
 * Opens WhatsApp chat with predefined phone number and message.
 * 
 * @component
 * @example
 * ```tsx
 * <WhatsApp />
 * ```
 */

import React from 'react';
import { Tooltip } from '@mui/material';
import { useTranslations } from 'next-intl';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { WhatsAppButton } from './styled';

const WhatsApp: React.FC = () => {
  const t = useTranslations('common');
  const phoneNumber = '+380504432255';
  const message = encodeURIComponent('Привіт! Я хочу дізнатися більше про ваші товари.');
  const whatsappUrl = `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${message}`;

  const handleClick = () => {
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <Tooltip title={t('whatsapp')} placement="right" arrow>
      <WhatsAppButton
        color="primary"
        aria-label="WhatsApp"
        onClick={handleClick}
        size="large"
      >
        <WhatsAppIcon />
      </WhatsAppButton>
    </Tooltip>
  );
};

export default WhatsApp;

