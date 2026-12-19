import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { PREFETCH_HOVER_DELAY_MS, usePrefetchOnIntent } from './usePrefetchOnIntent';

const setup = (prefetch = vi.fn().mockResolvedValue(undefined)) => {
  const queryClient = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result, unmount } = renderHook(() => usePrefetchOnIntent(prefetch), { wrapper });
  return { handlers: result.current, prefetch, queryClient, unmount };
};

describe('usePrefetchOnIntent', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    Object.defineProperty(navigator, 'connection', { value: undefined, configurable: true });
  });

  it('prefetches after the pointer rests on the link', () => {
    const { handlers, prefetch, queryClient } = setup();

    act(() => handlers.onMouseEnter());
    expect(prefetch).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(PREFETCH_HOVER_DELAY_MS));
    expect(prefetch).toHaveBeenCalledTimes(1);
    expect(prefetch).toHaveBeenCalledWith(queryClient);
  });

  it('skips links the pointer only passes over', () => {
    const { handlers, prefetch } = setup();

    act(() => {
      handlers.onMouseEnter();
      vi.advanceTimersByTime(PREFETCH_HOVER_DELAY_MS - 10);
      handlers.onMouseLeave();
      vi.advanceTimersByTime(PREFETCH_HOVER_DELAY_MS);
    });

    expect(prefetch).not.toHaveBeenCalled();
  });

  it('prefetches at once on keyboard focus and on touch', () => {
    const { handlers, prefetch } = setup();

    act(() => handlers.onFocus());
    act(() => handlers.onTouchStart());

    expect(prefetch).toHaveBeenCalledTimes(2);
  });

  it('does nothing when the browser asks to save data', () => {
    Object.defineProperty(navigator, 'connection', {
      value: { saveData: true },
      configurable: true
    });
    const { handlers, prefetch } = setup();

    act(() => handlers.onFocus());

    expect(prefetch).not.toHaveBeenCalled();
  });

  it('swallows a failed prefetch', async () => {
    const { handlers, prefetch } = setup(vi.fn().mockRejectedValue(new Error('offline')));

    await act(async () => handlers.onFocus());

    expect(prefetch).toHaveBeenCalledTimes(1);
  });

  it('cancels a pending prefetch on unmount', () => {
    const { handlers, prefetch, unmount } = setup();

    act(() => handlers.onMouseEnter());
    unmount();
    vi.advanceTimersByTime(PREFETCH_HOVER_DELAY_MS);

    expect(prefetch).not.toHaveBeenCalled();
  });
});
