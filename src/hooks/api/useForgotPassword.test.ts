import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import useForgotPassword from './useForgotPassword';
import { useForgotPassword as useForgotPasswordGenerated } from '@/api/generated/auth/auth';
import { toast } from 'sonner';

vi.mock('@/api/generated/auth/auth', () => ({
  useForgotPassword: vi.fn()
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

describe('useForgotPassword', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (useForgotPasswordGenerated as any).mockReturnValue({ mutate: vi.fn() });
  });

  it('should call useForgotPasswordGenerated with mutation options', () => {
    renderHook(() => useForgotPassword());
    expect(useForgotPasswordGenerated).toHaveBeenCalled();
  });

  it('should show error toast on error', () => {
    renderHook(() => useForgotPassword());
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const options = (useForgotPasswordGenerated as any).mock.calls[0][0];

    options.mutation.onError(new Error('Network Error'));

    expect(toast.error).toHaveBeenCalled();
  });
});
