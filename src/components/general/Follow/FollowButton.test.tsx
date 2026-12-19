import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import FollowButton from './FollowButton';

describe('FollowButton', () => {
  it('follows when not following', async () => {
    const onToggle = vi.fn().mockResolvedValue({ isFollowing: true, followerCount: 1 });
    render(<FollowButton label="Sara" isFollowing={false} onToggle={onToggle} />);

    const button = screen.getByRole('button', { name: 'Follow Sara' });
    expect(button.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(button);
    await waitFor(() => expect(onToggle).toHaveBeenCalledWith(false));
  });

  it('shows Following, and Unfollow on hover', () => {
    render(<FollowButton label="#react" isFollowing onToggle={vi.fn()} />);

    const button = screen.getByRole('button', { name: 'Unfollow #react' });
    expect(button.textContent).toBe('Following');
    fireEvent.pointerEnter(button);
    expect(button.textContent).toBe('Unfollow');
  });

  it('is disabled while saving', () => {
    render(<FollowButton label="Sara" isFollowing={false} onToggle={vi.fn()} pending />);
    expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(true);
  });
});
