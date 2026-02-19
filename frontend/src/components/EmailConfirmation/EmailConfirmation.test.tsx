import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider } from '@mui/material';
import userEvent from '@testing-library/user-event';
import EmailConfirmation from './EmailConfirmation';
import theme from '../../theme';
import { decodeToken } from '@/utils/decodeToken';
import { useRouter, useSearchParams } from 'next/navigation';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));

jest.mock('../../utils/decodeToken', () => ({
  decodeToken: jest.fn(),
}));

jest.mock('next-intl', () => ({
  useTranslations: (namespace?: string) => (key: string, values?: Record<string, string>) => {
    const translations: Record<string, string> = {
      'common.loading': 'Loading...',
      'emailConfirmation.greeting': values?.name ? `Welcome, ${values.name}!` : 'Welcome!',
      'emailConfirmation.description': 'We are very glad that you joined us. Please confirm your email to complete registration. To do this, simply click on the link below:',
      'emailConfirmation.confirmButton': 'Confirm email',
      'emailConfirmation.helpText': 'If the "Confirm email" button doesn\'t work, try copying and pasting the URL into your browser. If you still have problems with changing your password, then <a href="mailto:sniff.test.dev@gmail.com">contact us</a>.',
    };
    const fullKey = namespace ? `${namespace}.${key}` : key;
    return translations[fullKey] || translations[key] || key;
  },
}));

describe('EmailConfirmation Component', () => {
  let mockPush: jest.Mock;
  let mockSearchParams: { get: jest.Mock };

  beforeEach(() => {
    jest.clearAllMocks();

    mockPush = jest.fn();
    (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
    mockSearchParams = { get: jest.fn(() => 'test-token') };
    (useSearchParams as jest.Mock).mockReturnValue(mockSearchParams);
  });

  const renderComponent = () => {
    render(
      <ThemeProvider theme={theme}>
        <EmailConfirmation />
      </ThemeProvider>,
    );
  };

  it('renders user information and confirmation instructions', () => {
    (decodeToken as jest.Mock).mockReturnValueOnce({
      userId: 1,
      email: 'john@example.com',
      name: 'John Doe',
      role: 'customer',
    });

    renderComponent();

    expect(
      screen.getByRole('heading', { name: /Welcome, John Doe!/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /We are very glad that you joined us. Please confirm your email/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Confirm email/i }),
    ).toBeInTheDocument();
  });

  it('redirects on confirm button click', async () => {
    renderComponent();

    const confirmButton = screen.getByRole('button', {
      name: /confirm email/i,
    });

    await userEvent.click(confirmButton);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/');
    });
  });

  it('handles invalid token gracefully', () => {
    (decodeToken as jest.Mock).mockReturnValueOnce(null);

    renderComponent();

    expect(
      screen.getByText(/If the "Confirm email" button doesn't work/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /contact us/i }),
    ).toBeInTheDocument();
  });
});
