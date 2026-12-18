import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import useResetPassword from './useResetPassword';
import { useResetPassword as useResetPasswordGenerated } from '@/api/generated/auth/auth';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

vi.mock('@/api/generated/auth/auth', () => ({
  useResetPassword: vi.fn()
}));

vi.mock('react-router', () => ({
  useNavigate: vi.fn()
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

describe('useResetPassword', () => {
  const mockNavigate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (useNavigate as any).mockReturnValue(mockNavigate);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (useResetPasswordGenerated as any).mockReturnValue({ mutate: vi.fn() });
  });

  it('should navigate to login and show success toast on success', () => {
    renderHook(() => useResetPassword());
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const options = (useResetPasswordGenerated as any).mock.calls[0][0];

    options.mutation.onSuccess();

    expect(mockNavigate).toHaveBeenCalledWith('/login');
    expect(toast.success).toHaveBeenCalledWith('Password reset. You can now log in.');
  });

  it('should show error toast on error', () => {
    renderHook(() => useResetPassword());
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const options = (useResetPasswordGenerated as any).mock.calls[0][0];

    options.mutation.onError(new Error('Invalid token'));

    expect(toast.error).toHaveBeenCalled();
  });
});
