'use client';

/**
 * Header Component
 * 
 * Main application header component that provides:
 * - Search functionality with redirect to search page
 * - User profile access (avatar or sign-in link)
 * - Language switcher
 * 
 * The component automatically detects authentication status and shows
 * appropriate UI (profile avatar for authenticated users, sign-in link for guests).
 * 
 * @component
 * @example
 * ```tsx
 * <Header
 *   onSearch={(query) => console.log('Search:', query)}
 *   onProfileClick={() => router.push('/profile')}
 * />
 * ```
 */

import React from 'react';
import { TextField, InputAdornment } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { useRouter } from '@/i18n/routing';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher';
import { sessionStorage } from '@/store/user/session-storage';
import {
  HeaderContainer,
  SearchContainer,
  ActionsContainer,
  StyledIconButton,
  StyledAvatar,
} from './styled';

/**
 * Header Component Props
 * 
 * @interface HeaderProps
 * @property onSearch - Optional callback when search is performed
 * @property onProfileClick - Optional callback when profile is clicked
 */
interface HeaderProps {
  /** Callback function called when user performs a search */
  onSearch?: (query: string) => void;
  /** Callback function called when user clicks on profile */
  onProfileClick?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onSearch, onProfileClick }) => {
  const t = useTranslations('header');
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string;
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [user, setUser] = React.useState(sessionStorage.getUser());
  
  // Check authentication status and update on mount/change
  React.useEffect(() => {
    const checkAuth = () => {
      const currentUser = sessionStorage.getUser();
      const token = sessionStorage.getAccessToken();
      setUser(currentUser);
      setIsAuthenticated(!!(currentUser && token));
    };
    
    // Check on mount
    checkAuth();
    
    // Listen for storage changes (when user logs in/out in another tab)
    const handleStorageChange = () => {
      checkAuth();
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Also check periodically (in case of same-tab changes)
    const interval = setInterval(checkAuth, 1000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSearch?.(searchQuery);
  };

  const handleProfileIconClick = () => {
    if (!isAuthenticated) {
      // If not authenticated, redirect to signin
      router.push('/signin');
      return;
    }
    
    if (onProfileClick) {
      onProfileClick();
    } else {
      // Router from next-intl automatically adds locale prefix
      router.push('/profile');
    }
  };

  return (
    <HeaderContainer as="header">
      <SearchContainer as="form" onSubmit={handleSearchSubmit}>
        <TextField
          id="header-search-input"
          name="search"
          fullWidth
          placeholder={t('search')}
          value={searchQuery}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          variant="outlined"
        />
      </SearchContainer>
      <ActionsContainer>
        <LanguageSwitcher />
        <StyledIconButton
          onClick={handleProfileIconClick}
          aria-label={isAuthenticated ? t('userProfile') : t('signIn')}
          size="large"
        >
          {isAuthenticated ? (
            <StyledAvatar>
              {user?.name ? user.name.charAt(0).toUpperCase() : user?.email?.charAt(0).toUpperCase() || 'U'}
            </StyledAvatar>
          ) : (
            <AccountCircleIcon fontSize="large" />
          )}
        </StyledIconButton>
      </ActionsContainer>
    </HeaderContainer>
  );
};

export default Header;

