import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import type { ReactNode } from 'react';
import useLogin from './useLogin';
import { useLogin as useLoginGenerated } from '@/api/generated/auth/auth';
import { useNavigate, useLocation } from 'react-router';
import { toast } from 'sonner';
import { clearAccessToken, getAccessToken } from '@/lib/authSession';

vi.mock('@/api/generated/auth/auth', () => ({
  useLogin: vi.fn(),
  getCheckLoginStatusQueryKey: () => ['/v1/auth/me']
}));

vi.mock('react-router', () => ({
  useNavigate: vi.fn(),
  useLocation: vi.fn()
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } }
});

function Wrapper({ children }: { children: ReactNode }) {
  return createElement(QueryClientProvider, { client: queryClient }, children);
}

describe('useLogin', () => {
  const mockNavigate = vi.fn();
  const mockMutate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
    clearAccessToken();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (useNavigate as any).mockReturnValue(mockNavigate);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (useLocation as any).mockReturnValue({ search: '' });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (useLoginGenerated as any).mockReturnValue({ mutate: mockMutate });
  });

  it('should call useLoginGenerated with mutation options', () => {
    renderHook(() => useLogin(), { wrapper: Wrapper });
    expect(useLoginGenerated).toHaveBeenCalled();
  });

  it('should keep the token in memory and navigate on success', async () => {
    renderHook(() => useLogin(), { wrapper: Wrapper });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const options = (useLoginGenerated as any).mock.calls[0][0];

    await options.mutation.onSuccess({ token: 'mock-token', user: {} });

    expect(getAccessToken()).toBe('mock-token');
    expect(localStorage.getItem('accessToken')).toBeNull();
    expect(mockNavigate).toHaveBeenCalledWith('/home', { replace: true });
  });

  it('should use redirectTo from search params', async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (useLocation as any).mockReturnValue({ search: '?redirectTo=/dashboard' });
    renderHook(() => useLogin(), { wrapper: Wrapper });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const options = (useLoginGenerated as any).mock.calls[0][0];

    await options.mutation.onSuccess({ token: 'mock-token', user: {} });

    expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true });
  });

  it('should show error toast on error', () => {
    renderHook(() => useLogin(), { wrapper: Wrapper });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const options = (useLoginGenerated as any).mock.calls[0][0];

    options.mutation.onError(new Error('Invalid credentials'));

    expect(toast.error).toHaveBeenCalled();
  });
});
