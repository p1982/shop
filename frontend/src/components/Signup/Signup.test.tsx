import React from 'react';
import {
  render,
  fireEvent,
  waitFor,
  screen,
  act,
} from '@testing-library/react';
import Signup from './Signup';
import useUserStore from '@/store/user/user-store';

const pushMock = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

jest.mock('next-intl', () => ({
  useTranslations: () => (key: string) => {
    const translations: Record<string, string> = {
      'common.loading': 'Loading...',
      'auth.signup.success': 'Sign up successful',
      'auth.signup.failed': 'Sign up failed',
      'common.error': 'An error occurred',
      'auth.signup.name': 'Full name',
      'auth.signup.email': 'Email address',
      'auth.signup.password': 'Password',
      'auth.signup.confirmPassword': 'Confirm password',
      'auth.signup.agreeToTerms': 'I agree to the privacy policy',
      'auth.signup.signupButton': 'Create profile',
    };
    return translations[key] || key;
  },
}));

const toastMocks = {
  loading: jest.fn().mockReturnValue('toast-id'),
  dismiss: jest.fn(),
  success: jest.fn(),
  error: jest.fn(),
};

jest.mock('react-toastify', () => ({
  __esModule: true,
  toast: toastMocks,
  ToastContainer: () => <div data-testid="toast-container" />,
}));

// Mock sessionStorage
const sessionStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};

Object.defineProperty(window, 'sessionStorage', {
  value: sessionStorageMock,
  writable: true,
});

describe('Signup component', () => {
  const fetchSignupMock = jest.fn();

  const resetStore = () => {
    useUserStore.setState({
      refreshToken: null,
      loading: false,
      fetchUser: jest.fn(),
      fetchSignup: fetchSignupMock,
      setRefreshToken: jest.fn(),
      logout: jest.fn(),
    });
  };

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    fetchSignupMock.mockReset();
    sessionStorageMock.getItem.mockReturnValue(null);
    sessionStorageMock.setItem.mockClear();
    sessionStorageMock.removeItem.mockClear();
    resetStore();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('submits signup form and redirects on success', async () => {
    const mockUser = {
      user: { email: 'new@example.com', id: 1 },
      accessToken: 'token',
      refreshToken: 'refresh-token',
    };
    fetchSignupMock.mockResolvedValue(mockUser);

    render(<Signup />);

    fireEvent.change(screen.getByPlaceholderText('Full name'), {
      target: { value: 'John Doe' },
    });
    fireEvent.change(screen.getByPlaceholderText('Email address'), {
      target: { value: 'new@example.com' },
    });
    fireEvent.change(screen.getAllByPlaceholderText('Password')[0], {
      target: { value: 'Password123' },
    });
    fireEvent.change(screen.getAllByPlaceholderText('Confirm password')[0], {
      target: { value: 'Password123' },
    });

    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /create profile/i }));

    await waitFor(() =>
      expect(fetchSignupMock).toHaveBeenCalledWith({
        name: 'John Doe',
        email: 'new@example.com',
        password: 'Password123',
      }),
    );

    act(() => {
      jest.runOnlyPendingTimers();
    });

    // Verify sessionStorage was called to store access token and user
    expect(sessionStorageMock.setItem).toHaveBeenCalledWith(
      'accessToken',
      'token',
    );
    expect(sessionStorageMock.setItem).toHaveBeenCalledWith(
      'user',
      JSON.stringify(mockUser.user),
    );

    expect(toastMocks.success).toHaveBeenCalledWith('Sign up successful');
    expect(pushMock).toHaveBeenCalledWith('/');
  });

  it('shows error toast when signup fails', async () => {
    const error = new Error('Email already used');
    fetchSignupMock.mockRejectedValue(error);

    render(<Signup />);

    fireEvent.change(screen.getByPlaceholderText('Full name'), {
      target: { value: 'Jane Doe' },
    });
    fireEvent.change(screen.getByPlaceholderText('Email address'), {
      target: { value: 'fail@example.com' },
    });
    fireEvent.change(screen.getAllByPlaceholderText('Password')[0], {
      target: { value: 'Password123' },
    });
    fireEvent.change(screen.getAllByPlaceholderText('Confirm password')[0], {
      target: { value: 'Password123' },
    });

    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /create profile/i }));

    await waitFor(() => expect(fetchSignupMock).toHaveBeenCalled());

    act(() => {
      jest.runOnlyPendingTimers();
    });

    expect(toastMocks.error).toHaveBeenCalledWith('Email already used');
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('shows error toast when fetchSignup returns null', async () => {
    fetchSignupMock.mockResolvedValue(null);

    render(<Signup />);

    fireEvent.change(screen.getByPlaceholderText('Full name'), {
      target: { value: 'Test User' },
    });
    fireEvent.change(screen.getByPlaceholderText('Email address'), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getAllByPlaceholderText('Password')[0], {
      target: { value: 'Password123' },
    });
    fireEvent.change(screen.getAllByPlaceholderText('Confirm password')[0], {
      target: { value: 'Password123' },
    });

    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /create profile/i }));

    await waitFor(() => expect(fetchSignupMock).toHaveBeenCalled());

    act(() => {
      jest.runOnlyPendingTimers();
    });

    expect(toastMocks.error).toHaveBeenCalledWith('Sign up failed');
    expect(pushMock).not.toHaveBeenCalled();
  });
});
