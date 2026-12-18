import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import ConfirmDialog from './ConfirmDialog';

const setup = (props: Partial<Parameters<typeof ConfirmDialog>[0]> = {}) => {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  render(
    <ConfirmDialog
      open
      title="Delete message?"
      description="This can't be undone."
      confirmText="Delete"
      onConfirm={onConfirm}
      onCancel={onCancel}
      {...props}
    />
  );
  return { onConfirm, onCancel };
};

describe('ConfirmDialog', () => {
  it('confirms and cancels', () => {
    const { onConfirm, onCancel } = setup();
    expect(screen.getByText('Delete message?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('disables the confirm button while pending and supports custom labels', () => {
    setup({ isPending: true, cancelText: 'Keep it' });
    expect((screen.getByRole('button', { name: 'Delete' }) as HTMLButtonElement).disabled).toBe(
      true
    );
    expect(screen.getByRole('button', { name: 'Keep it' })).toBeTruthy();
  });

  it('renders nothing when closed', () => {
    setup({ open: false });
    expect(screen.queryByText('Delete message?')).toBeNull();
  });
});
