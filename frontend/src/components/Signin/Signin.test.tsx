import React from 'react';
import {
  render,
  fireEvent,
  waitFor,
  screen,
  act,
} from '@testing-library/react';
import Signin from './Signin';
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
      'auth.signin.success': 'Sign in successful',
      'auth.signin.failed': 'Sign in failed',
      'common.error': 'An error occurred',
      'auth.signin.email': 'Email address',
      'auth.signin.password': 'Password',
      'auth.signin.signinButton': 'Sign in',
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

describe('Signin component', () => {
  const fetchUserMock = jest.fn();

  const resetStore = () => {
    useUserStore.setState({
      refreshToken: null,
      loading: false,
      fetchUser: fetchUserMock,
      fetchSignup: jest.fn(),
      setRefreshToken: jest.fn(),
      logout: jest.fn(),
    });
  };

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    fetchUserMock.mockReset();
    sessionStorageMock.getItem.mockReturnValue(null);
    sessionStorageMock.setItem.mockClear();
    sessionStorageMock.removeItem.mockClear();
    resetStore();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('submits credentials and navigates on success', async () => {
    const mockUser = {
      user: { email: 'test@example.com', id: 1 },
      accessToken: 'token',
      refreshToken: 'refresh-token',
    };
    fetchUserMock.mockResolvedValue(mockUser);

    render(<Signin />);

    fireEvent.change(screen.getByPlaceholderText('Email address'), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Password'), {
      target: { value: 'Password123' },
    });

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() =>
      expect(fetchUserMock).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'Password123',
      }),
    );

    await waitFor(() => expect(toastMocks.loading).toHaveBeenCalled());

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

    expect(toastMocks.success).toHaveBeenCalledWith('Sign in successful');
    expect(pushMock).toHaveBeenCalledWith('/');
  });

  it('shows error toast when authentication fails', async () => {
    const error = new Error('Invalid credentials');
    fetchUserMock.mockRejectedValue(error);

    render(<Signin />);

    fireEvent.change(screen.getByPlaceholderText('Email address'), {
      target: { value: 'oops@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Password'), {
      target: { value: 'badpass' },
    });

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => expect(fetchUserMock).toHaveBeenCalled());

    act(() => {
      jest.runOnlyPendingTimers();
    });

    expect(toastMocks.error).toHaveBeenCalledWith('Invalid credentials');
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('shows error toast when fetchUser returns null', async () => {
    fetchUserMock.mockResolvedValue(null);

    render(<Signin />);

    fireEvent.change(screen.getByPlaceholderText('Email address'), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Password'), {
      target: { value: 'password' },
    });

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => expect(fetchUserMock).toHaveBeenCalled());

    act(() => {
      jest.runOnlyPendingTimers();
    });

    expect(toastMocks.error).toHaveBeenCalledWith('Sign in failed');
    expect(pushMock).not.toHaveBeenCalled();
  });
});
