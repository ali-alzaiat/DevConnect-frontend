import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import BookmarkToggle from './BookmarkToggle';

describe('BookmarkToggle', () => {
  it('says what clicking will do and reports the click', () => {
    const onToggle = vi.fn();
    const { rerender } = render(
      <BookmarkToggle saved={false} onToggle={onToggle} noun="article" />
    );
    const button = screen.getByRole('button', { name: 'Save article to reading list' });
    expect(button.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(button);
    expect(onToggle).toHaveBeenCalledTimes(1);

    rerender(<BookmarkToggle saved onToggle={onToggle} noun="article" />);
    expect(
      screen
        .getByRole('button', { name: 'Remove article from reading list' })
        .getAttribute('aria-pressed')
    ).toBe('true');
  });

  it('keeps a card click on the button, not the card link', () => {
    const onNavigate = vi.fn();
    render(
      <div onClick={onNavigate}>
        <BookmarkToggle saved={false} onToggle={vi.fn()} noun="snippet" />
      </div>
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('shows text on detail pages', () => {
    render(<BookmarkToggle saved variant="label" onToggle={vi.fn()} noun="snippet" />);
    expect(screen.getByRole('button', { name: 'Saved' })).toBeTruthy();
  });
});
