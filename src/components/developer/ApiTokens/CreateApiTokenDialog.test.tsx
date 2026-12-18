import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CreateApiTokenDialog from './CreateApiTokenDialog';
import { useCreateApiToken } from '@/hooks/api/useApiTokens';

vi.mock('@/hooks/api/useApiTokens', () => ({ useCreateApiToken: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

// Radix checkboxes measure themselves; jsdom has no ResizeObserver
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

describe('CreateApiTokenDialog', () => {
  const mutateAsync = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useCreateApiToken).mockReturnValue({
      mutateAsync,
      isPending: false
    } as unknown as ReturnType<typeof useCreateApiToken>);
  });

  it('creates a read-only token by default and shows it once', async () => {
    mutateAsync.mockResolvedValue({ token: 'dc_pat_secret123' });
    render(<CreateApiTokenDialog open onOpenChange={vi.fn()} />);

    const create = screen.getByRole('button', { name: 'Create token' });
    expect((create as HTMLButtonElement).disabled).toBe(true);

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: '  Claude ' } });
    fireEvent.click(create);

    await waitFor(() =>
      expect(screen.getByTestId('secret-value').textContent).toBe('dc_pat_secret123')
    );
    expect(mutateAsync).toHaveBeenCalledWith({
      data: { name: 'Claude', scopes: ['articles:read', 'snippets:read'], expiresInDays: 90 }
    });
    expect(screen.getByText(/won.t be able to see it again/)).toBeTruthy();
  });

  it('needs at least one scope', () => {
    render(<CreateApiTokenDialog open onOpenChange={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'CI' } });
    for (const box of screen.getAllByRole('checkbox', { checked: true })) fireEvent.click(box);
    expect(
      (screen.getByRole('button', { name: 'Create token' }) as HTMLButtonElement).disabled
    ).toBe(true);
  });
});
