'use client';

/**
 * Telegram Component
 * 
 * Fixed floating button component for Telegram communication.
 * Positioned above the WhatsApp button in the bottom-left corner.
 * Opens Telegram bot chat with predefined bot username.
 * 
 * @component
 * @example
 * ```tsx
 * <Telegram />
 * ```
 */

import React from 'react';
import { Tooltip } from '@mui/material';
import { useTranslations } from 'next-intl';
import TelegramIcon from '@mui/icons-material/Telegram';
import { TelegramButton } from './styled';

const Telegram: React.FC = () => {
  const t = useTranslations('common');
  // Replace with your actual Telegram bot username or link
  const botUsername = 'pavlo_shop_bot.'; // Change this to your bot username
  const telegramUrl = `https://t.me/${botUsername}`;

  const handleClick = () => {
    window.open(telegramUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <Tooltip title={t('telegram')} placement="right" arrow>
      <TelegramButton
        color="primary"
        aria-label="Telegram"
        onClick={handleClick}
        size="large"
      >
        <TelegramIcon />
      </TelegramButton>
    </Tooltip>
  );
};

export default Telegram;

