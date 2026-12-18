import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import LoadMore from './LoadMore';

const setup = (props: Partial<Parameters<typeof LoadMore>[0]> = {}) => {
  const onLoadMore = vi.fn();
  const { container } = render(
    <LoadMore
      shown={12}
      total={30}
      hasNextPage
      isFetchingNextPage={false}
      onLoadMore={onLoadMore}
      noun="articles"
      {...props}
    />
  );
  return { onLoadMore, container };
};

describe('LoadMore', () => {
  it('shows progress and loads the next page on click', () => {
    const { onLoadMore } = setup();
    expect(screen.getByText('Showing 12 of 30 articles')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Load more articles' }));
    expect(onLoadMore).toHaveBeenCalledOnce();
  });

  it('disables the button while a page is loading', () => {
    setup({ isFetchingNextPage: true });
    expect(screen.getByRole('button', { name: /loading/i }).hasAttribute('disabled')).toBe(true);
  });

  it('renders nothing once every item is on screen', () => {
    const { container } = setup({ shown: 30, hasNextPage: false });
    expect(container.innerHTML).toBe('');
  });
});
