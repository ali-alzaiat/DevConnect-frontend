import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import type { ReactNode } from 'react';
import { io } from 'socket.io-client';
import { getGetChatsQueryKey } from '@/api/generated/chats/chats';
import type { ChatResponseDto } from '@/api/model';
import type { ChatMessagePages } from '@/components/chats/types';
import { useChatSocket } from './useChatSocket';
import { getChatMessagesQueryKey } from './useChatMessages';

type Handler = (payload: unknown) => void;
const handlers = new Map<string, Handler>();
const socket = {
  on: vi.fn((event: string, handler: Handler) => handlers.set(event, handler)),
  disconnect: vi.fn()
};

vi.mock('socket.io-client', () => ({ io: vi.fn(() => socket) }));

describe('useChatSocket', () => {
  let queryClient: QueryClient;
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);

  beforeEach(() => {
    vi.clearAllMocks();
    handlers.clear();
    localStorage.clear();
    queryClient = new QueryClient();
  });

  it('does not connect without a token', () => {
    renderHook(() => useChatSocket(), { wrapper });
    expect(io).not.toHaveBeenCalled();
  });

  it('connects with the token and disconnects on unmount', () => {
    localStorage.setItem('accessToken', 'abc');
    const { unmount } = renderHook(() => useChatSocket(), { wrapper });
    expect(io).toHaveBeenCalledWith(
      expect.stringMatching(/\/chat$/),
      expect.objectContaining({ auth: { token: 'abc' } })
    );
    unmount();
    expect(socket.disconnect).toHaveBeenCalled();
  });

  it('adds new messages to the cached conversation and refreshes the list', () => {
    localStorage.setItem('accessToken', 'abc');
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    queryClient.setQueryData<ChatMessagePages>(getChatMessagesQueryKey(1), {
      pages: [{ data: [], nextCursor: null }],
      pageParams: [undefined]
    });
    renderHook(() => useChatSocket(), { wrapper });

    handlers.get('message:new')?.({
      id: 7,
      chatId: 1,
      content: 'hi',
      createdAt: '2026-12-18T09:00:00Z',
      author: { id: 2, name: 'Sara' }
    });

    const cached = queryClient.getQueryData<ChatMessagePages>(getChatMessagesQueryKey(1));
    expect(cached?.pages[0].data.map((m) => m.id)).toEqual([7]);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: getGetChatsQueryKey() });
  });

  it('applies presence updates to the chat list', () => {
    localStorage.setItem('accessToken', 'abc');
    queryClient.setQueryData<ChatResponseDto[]>(getGetChatsQueryKey(), [
      {
        id: 1,
        name: 'Sara',
        isGroup: false,
        members: [{ id: 2, name: 'Sara', online: false }],
        lastMessage: null,
        unreadCount: 0,
        createdAt: '',
        updatedAt: ''
      }
    ]);
    renderHook(() => useChatSocket(), { wrapper });

    handlers.get('presence:update')?.({ userId: 2, online: true });

    const chats = queryClient.getQueryData<ChatResponseDto[]>(getGetChatsQueryKey());
    expect(chats?.[0].members[0].online).toBe(true);
  });
});
