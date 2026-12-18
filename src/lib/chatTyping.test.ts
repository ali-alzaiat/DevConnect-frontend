import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TYPING_TIMEOUT_MS } from '@/components/chats/constants';
import {
  clearTyping,
  getTypingUserIds,
  markTyping,
  resetTyping,
  subscribeTyping
} from './chatTyping';

describe('chatTyping', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetTyping();
  });
  afterEach(() => vi.useRealTimers());

  it('tracks typing per chat and expires on its own', () => {
    markTyping(1, 2);
    markTyping(1, 3);
    markTyping(9, 4);
    expect(getTypingUserIds(1)).toEqual([2, 3]);
    expect(getTypingUserIds(9)).toEqual([4]);

    vi.advanceTimersByTime(TYPING_TIMEOUT_MS);
    expect(getTypingUserIds(1)).toEqual([]);
  });

  it('restarts the timer when someone keeps typing', () => {
    markTyping(1, 2);
    vi.advanceTimersByTime(TYPING_TIMEOUT_MS - 100);
    markTyping(1, 2);
    vi.advanceTimersByTime(TYPING_TIMEOUT_MS - 100);
    expect(getTypingUserIds(1)).toEqual([2]);
  });

  it('keeps the same array until something changes, and notifies on change', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeTyping(listener);
    markTyping(1, 2);
    const first = getTypingUserIds(1);
    markTyping(1, 2);
    expect(getTypingUserIds(1)).toBe(first);
    expect(listener).toHaveBeenCalledTimes(1);

    clearTyping(1, 2);
    expect(getTypingUserIds(1)).toEqual([]);
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
  });
});
