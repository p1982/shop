'use client';

/**
 * Language Switcher Component
 * 
 * Dropdown component for switching between available languages.
 * Displays current language with flag emoji and allows selection of other languages.
 * Automatically updates the URL with the new locale while preserving the current path.
 * 
 * Supported languages:
 * - English (en) 🇬🇧
 * - Ukrainian (uk) 🇺🇦
 * 
 * @component
 * @example
 * ```tsx
 * <LanguageSwitcher />
 * ```
 */

import React from 'react';
import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/routing';
import { MenuItem, Select, FormControl } from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import {
  formControlStyles,
  selectStyles,
  MenuItemContainer,
  FlagEmoji,
} from './styled';

/**
 * Available Languages Configuration
 * 
 * Defines all supported languages with their codes, labels, and flag emojis.
 */
const languages = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'uk', label: 'Українська', flag: '🇺🇦' },
];

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const handleChange = (event: SelectChangeEvent<string>) => {
    const newLocale = event.target.value as string;
    // Get current pathname - usePathname() from next-intl should return pathname without locale
    // But if it includes locale, we need to remove it first
    let currentPath = pathname || '/';
    
    // Remove locale prefix if present (e.g., '/en/profile' -> '/profile')
    const localePrefix = `/${locale}`;
    if (currentPath.startsWith(localePrefix)) {
      currentPath = currentPath.slice(localePrefix.length) || '/';
    }
    
    // router.replace will automatically add the new locale prefix
    router.replace(currentPath, { locale: newLocale });
  };

  const currentLanguage = languages.find(lang => lang.code === locale) || languages[0];

  return (
    <FormControl size="small" sx={formControlStyles}>
      <Select
        value={locale}
        onChange={handleChange}
        displayEmpty
        renderValue={() => (
          <FlagEmoji>{currentLanguage.flag}</FlagEmoji>
        )}
        sx={selectStyles}
      >
        {languages.map(lang => (
          <MenuItem key={lang.code} value={lang.code}>
            <MenuItemContainer>
              <FlagEmoji>{lang.flag}</FlagEmoji>
              <span>{lang.label}</span>
            </MenuItemContainer>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
