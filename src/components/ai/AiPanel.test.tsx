import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import AiPanel from './AiPanel';

describe('AiPanel', () => {
  it('renders the markdown answer and marks saved answers', () => {
    render(
      <AiPanel
        title="AI summary"
        isPending={false}
        text="- **First** point"
        cached
        onClose={vi.fn()}
      />
    );
    expect(screen.getByText('First').tagName).toBe('STRONG');
    expect(screen.getByText(/saved answer/)).toBeTruthy();
  });

  it('shows a loading state while writing', () => {
    render(<AiPanel title="AI summary" isPending onClose={vi.fn()} />);
    expect(screen.getByRole('status', { name: 'Writing' })).toBeTruthy();
  });

  it('shows the error with a retry, and closes', () => {
    const onRetry = vi.fn();
    const onClose = vi.fn();
    render(
      <AiPanel
        title="AI summary"
        isPending={false}
        error="Too many AI requests"
        onRetry={onRetry}
        onClose={onClose}
      />
    );
    expect(screen.getByText('Too many AI requests')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close ai summary' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
