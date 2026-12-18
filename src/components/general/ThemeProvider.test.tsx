import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './ThemeProvider';
import { useTheme } from '@/contexts/ThemeContext';
import { getCheckLoginStatusQueryKey } from '@/api/generated/auth/auth';
import type { UserResponseDTO } from '@/api/model';
import { customFetch } from '../../../axios-instance';
import { toast } from 'sonner';

vi.mock('../../../axios-instance', () => ({ customFetch: vi.fn() }));
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

const fetchMock = vi.mocked(customFetch);

const user = (theme: string | null): UserResponseDTO => ({
  id: 1,
  name: 'Ali',
  email: 'ali@example.com',
  role: 'USER',
  createdAt: '2026-12-18T00:00:00.000Z',
  preferences: theme ? { theme: theme as 'light', language: 'en' } : null
});

const Probe = () => {
  const { theme, setTheme } = useTheme();
  return (
    <>
      <span data-testid="theme">{theme}</span>
      {(['light', 'dark', 'system'] as const).map((option) => (
        <button key={option} onClick={() => setTheme(option)}>
          {option}
        </button>
      ))}
    </>
  );
};

const choose = (theme: string) => fireEvent.click(screen.getByRole('button', { name: theme }));

const renderProvider = (client: QueryClient) =>
  render(
    <QueryClientProvider client={client}>
      <ThemeProvider>
        <Probe />
      </ThemeProvider>
    </QueryClientProvider>
  );

const newClient = () =>
  new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });

describe('ThemeProvider', () => {
  beforeEach(() => {
    localStorage.clear();
    fetchMock.mockReset();
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as never;
  });

  it("applies the account's theme over this browser's copy", async () => {
    localStorage.setItem('vite-ui-theme', 'light');
    fetchMock.mockResolvedValue(user('dark'));

    renderProvider(newClient());

    await waitFor(() => expect(screen.getByTestId('theme').textContent).toBe('dark'));
    expect(localStorage.getItem('vite-ui-theme')).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it("keeps this browser's theme when nobody is signed in, and saves nothing", async () => {
    localStorage.setItem('vite-ui-theme', 'dark');
    fetchMock.mockRejectedValue(new Error('401'));

    renderProvider(newClient());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    choose('light');

    expect(screen.getByTestId('theme').textContent).toBe('light');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('saves a new choice to the account', async () => {
    fetchMock.mockImplementation(async (config) =>
      config.method === 'PATCH' ? { theme: 'system', language: 'en' } : user('light')
    );
    const client = newClient();

    renderProvider(client);
    await waitFor(() => expect(screen.getByTestId('theme').textContent).toBe('light'));
    choose('system');

    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          url: '/v1/user/preferences',
          method: 'PATCH',
          data: { theme: 'system' }
        }),
        undefined
      )
    );
    expect(screen.getByTestId('theme').textContent).toBe('system');
    expect(
      client.getQueryData<UserResponseDTO>(getCheckLoginStatusQueryKey())?.preferences?.theme
    ).toBe('system');
  });

  it('goes back to the saved theme when saving fails', async () => {
    fetchMock.mockImplementation(async (config) => {
      if (config.method === 'PATCH') throw new Error('offline');
      return user('light');
    });
    const client = newClient();

    renderProvider(client);
    await waitFor(() => expect(screen.getByTestId('theme').textContent).toBe('light'));
    choose('dark');

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(
      client.getQueryData<UserResponseDTO>(getCheckLoginStatusQueryKey())?.preferences?.theme
    ).toBe('light');
    expect(screen.getByTestId('theme').textContent).toBe('light');
  });
});
