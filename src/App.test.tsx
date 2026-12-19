import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TooltipProvider } from './components/ui/tooltip';
import { useCheckLoginStatus } from './api/generated/auth/auth';
import App from './App';

vi.mock('./api/generated/auth/auth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./api/generated/auth/auth')>()),
  useCheckLoginStatus: vi.fn()
}));

// The chat socket is not part of what this test is about
vi.mock('./hooks/api/useChatSocket', () => ({ useChatSocket: vi.fn() }));

const mockLoginCheck = (state: { isLoading: boolean; data?: unknown }) =>
  vi.mocked(useCheckLoginStatus).mockReturnValue(state as ReturnType<typeof useCheckLoginStatus>);

const renderAt = (path: string) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <TooltipProvider>
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    }))
  });
});

describe('App shell', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.clearAllMocks());

  it('shows the sidebar and a content skeleton while the login check runs', () => {
    localStorage.setItem('accessToken', 'token');
    mockLoginCheck({ isLoading: true });

    renderAt('/projects');

    expect(screen.getByRole('link', { name: /Projects/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Search or jump to/ })).toBeTruthy();
    expect(screen.getByText('Loading page')).toBeTruthy();
    expect(screen.getByRole('status', { name: 'Loading your account' })).toBeTruthy();
  });

  it('sends a visitor without a token to the sign-in page without waiting for the check', async () => {
    mockLoginCheck({ isLoading: true });

    renderAt('/projects');

    expect(screen.queryByRole('link', { name: /Projects/ })).toBeNull();
    expect(await screen.findByRole('button', { name: /Sign in|Log in/i })).toBeTruthy();
  });
});
