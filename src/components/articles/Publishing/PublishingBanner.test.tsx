import { fireEvent, render, screen } from '@testing-library/react';

import { describe, expect, it, vi } from 'vitest';
import PublishingBanner from './PublishingBanner';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const handlers = () => ({
  onPublishNow: vi.fn().mockResolvedValue(undefined),
  onSchedule: vi.fn().mockResolvedValue(undefined),
  onMoveToDrafts: vi.fn().mockResolvedValue(undefined)
});

describe('PublishingBanner', () => {
  it('offers publish and schedule for a draft', async () => {
    const props = handlers();
    render(<PublishingBanner status="DRAFT" {...props} />);
    expect(screen.getByText('Draft')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /back to draft/i })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /publish now/i }));
    expect(props.onPublishNow).toHaveBeenCalled();
  });

  it('shows the time and offers to cancel for a scheduled article', async () => {
    const props = handlers();
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    tomorrow.setHours(9, 0, 0, 0);
    render(<PublishingBanner status="SCHEDULED" publishAt={tomorrow.toISOString()} {...props} />);
    expect(screen.getByText(/scheduled to publish tomorrow at/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /back to draft/i }));
    expect(props.onMoveToDrafts).toHaveBeenCalled();
  });
});
