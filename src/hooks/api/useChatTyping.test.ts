import { describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { TYPING_THROTTLE_MS } from '@/components/chats/constants';
import { emitChatEvent } from '@/lib/chatSocket';
import { useNotifyTyping } from './useChatTyping';

vi.mock('@/lib/chatSocket', () => ({ emitChatEvent: vi.fn() }));

describe('useNotifyTyping', () => {
  it('sends typing at most once per throttle window per chat', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ chatId }) => useNotifyTyping(chatId), {
      initialProps: { chatId: 1 as number | null }
    });

    result.current();
    result.current();
    expect(emitChatEvent).toHaveBeenCalledTimes(1);
    expect(emitChatEvent).toHaveBeenCalledWith('typing', { chatId: 1 });

    vi.advanceTimersByTime(TYPING_THROTTLE_MS);
    result.current();
    expect(emitChatEvent).toHaveBeenCalledTimes(2);

    // Switching chats sends right away
    rerender({ chatId: 2 });
    result.current();
    expect(emitChatEvent).toHaveBeenLastCalledWith('typing', { chatId: 2 });

    rerender({ chatId: null });
    result.current();
    expect(emitChatEvent).toHaveBeenCalledTimes(3);
    vi.useRealTimers();
  });
});
