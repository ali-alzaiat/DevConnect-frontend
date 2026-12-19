import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import VisibilityBadge from './VisibilityBadge';
import VisibilityField from './VisibilityField';

describe('VisibilityBadge', () => {
  it('flags unlisted and private items', () => {
    const { rerender } = render(<VisibilityBadge visibility="UNLISTED" />);
    expect(screen.getByText('Unlisted')).toBeTruthy();
    rerender(<VisibilityBadge visibility="PRIVATE" />);
    expect(screen.getByText('Private')).toBeTruthy();
  });

  it('hides public on cards but shows it when asked', () => {
    const { container, rerender } = render(<VisibilityBadge visibility="PUBLIC" />);
    expect(container.textContent).toBe('');
    rerender(<VisibilityBadge visibility="PUBLIC" showPublic />);
    expect(screen.getByText('Public')).toBeTruthy();
  });
});

describe('VisibilityField', () => {
  it('checks the current value and reports a new pick', () => {
    const onChange = vi.fn();
    render(<VisibilityField value="PRIVATE" onChange={onChange} noun="article" />);
    expect(screen.getByRole('radiogroup', { name: 'Who can see this article' })).toBeTruthy();
    expect((screen.getByRole('radio', { name: /Private/ }) as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByRole('radio', { name: /Public/ }));
    expect(onChange).toHaveBeenCalledWith('PUBLIC');
  });
});
