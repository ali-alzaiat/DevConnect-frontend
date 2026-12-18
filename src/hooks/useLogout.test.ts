import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLogout } from './useLogout';
import { useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { logout as endSession } from '@/api/generated/auth/auth';
import { getAccessToken, setAccessToken } from '@/lib/authSession';

vi.mock('react-router', () => ({
  useNavigate: vi.fn()
}));

vi.mock('@tanstack/react-query', () => ({
  useQueryClient: vi.fn()
}));

vi.mock('@/api/generated/auth/auth', () => ({
  logout: vi.fn()
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn()
  }
}));

describe('useLogout', () => {
  const mockNavigate = vi.fn();
  const mockQueryClient = {
    clear: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useNavigate).mockReturnValue(mockNavigate);
    vi.mocked(useQueryClient).mockReturnValue(
      mockQueryClient as unknown as ReturnType<typeof useQueryClient>
    );
    setAccessToken('mock-token');
  });

  it('revokes the session, clears the token and cache, and navigates to login', async () => {
    vi.mocked(endSession).mockResolvedValue(undefined);
    const { result } = renderHook(() => useLogout());

    await act(() => result.current.logout());

    expect(endSession).toHaveBeenCalled();
    expect(getAccessToken()).toBeNull();
    expect(mockQueryClient.clear).toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith('You have been logged out.');
    expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true });
  });

  it('still signs out locally when the server cannot be reached', async () => {
    vi.mocked(endSession).mockRejectedValue(new Error('Network Error'));
    const { result } = renderHook(() => useLogout());

    await act(() => result.current.logout());

    expect(getAccessToken()).toBeNull();
    expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true });
  });
});
