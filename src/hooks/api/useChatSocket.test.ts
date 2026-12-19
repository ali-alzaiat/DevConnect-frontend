import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import type { ReactNode } from 'react';
import { io } from 'socket.io-client';
import type { ChatResponseDto } from '@/api/model';
import type { ChatListPages, ChatMessagePages } from '@/components/chats/types';
import { useChatSocket } from './useChatSocket';
import { getChatMessagesQueryKey } from './useChatMessages';
import { getChatListQueryKey } from './useChatList';
import { getGetUnreadTotalQueryKey } from '@/api/generated/chats/chats';
import { getCheckLoginStatusQueryKey } from '@/api/generated/auth/auth';
import { getTypingUserIds, resetTyping } from '@/lib/chatTyping';
import { clearAccessToken, refreshAccessToken, setAccessToken } from '@/lib/authSession';

type Handler = (payload: unknown) => void;
const handlers = new Map<string, Handler>();
const socket = {
  on: vi.fn((event: string, handler: Handler) => handlers.set(event, handler)),
  disconnect: vi.fn(),
  connect: vi.fn(),
  emit: vi.fn()
};

vi.mock('socket.io-client', () => ({ io: vi.fn(() => socket) }));
vi.mock('@/lib/authSession', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/authSession')>()),
  refreshAccessToken: vi.fn()
}));

describe('useChatSocket', () => {
  let queryClient: QueryClient;
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);

  beforeEach(() => {
    vi.clearAllMocks();
    handlers.clear();
    clearAccessToken();
    queryClient = new QueryClient();
    resetTyping();
  });

  it('does not connect without a token', () => {
    renderHook(() => useChatSocket(), { wrapper });
    expect(io).not.toHaveBeenCalled();
  });

  it('connects with the token and disconnects on unmount', () => {
    setAccessToken('abc');
    const { unmount } = renderHook(() => useChatSocket(), { wrapper });
    const [, options] = vi.mocked(io).mock.calls[0] as unknown as [
      string,
      { auth: (send: (data: object) => void) => void }
    ];
    expect(io).toHaveBeenCalledWith(expect.stringMatching(/\/chat$/), expect.any(Object));

    // The token is read on each connect, so a refreshed token is picked up
    const send = vi.fn();
    options.auth(send);
    expect(send).toHaveBeenCalledWith({ token: 'abc' });
    setAccessToken('fresh');
    options.auth(send);
    expect(send).toHaveBeenLastCalledWith({ token: 'fresh' });

    unmount();
    expect(socket.disconnect).toHaveBeenCalled();
  });

  it('refreshes the token and reconnects once when the server drops the socket', async () => {
    setAccessToken('expired');
    vi.mocked(refreshAccessToken).mockResolvedValue('fresh');
    renderHook(() => useChatSocket(), { wrapper });

    handlers.get('disconnect')!('io server disconnect');
    await vi.waitFor(() => expect(socket.connect).toHaveBeenCalledTimes(1));

    // A second drop without a successful connect in between is not retried
    handlers.get('disconnect')!('io server disconnect');
    expect(refreshAccessToken).toHaveBeenCalledTimes(1);

    // Other disconnects are left to socket.io's own reconnection
    handlers.get('connect')!(undefined);
    handlers.get('disconnect')!('transport close');
    expect(refreshAccessToken).toHaveBeenCalledTimes(1);
  });

  it('does not reconnect when the session has ended', async () => {
    setAccessToken('expired');
    vi.mocked(refreshAccessToken).mockResolvedValue(null);
    renderHook(() => useChatSocket(), { wrapper });

    handlers.get('disconnect')!('io server disconnect');
    await vi.waitFor(() => expect(refreshAccessToken).toHaveBeenCalled());
    expect(socket.connect).not.toHaveBeenCalled();
  });

  const sara: ChatResponseDto = {
    id: 1,
    name: 'Sara',
    isGroup: false,
    members: [{ id: 2, name: 'Sara', online: false }],
    lastMessage: null,
    unreadCount: 0,
    createdAt: '',
    updatedAt: ''
  };
  const listOf = (...chats: ChatResponseDto[]): ChatListPages => ({
    pages: [{ data: chats, nextCursor: null }],
    pageParams: [undefined]
  });
  const incoming = {
    id: 7,
    chatId: 1,
    content: 'hi',
    createdAt: '2026-12-18T09:00:00Z',
    author: { id: 2, name: 'Sara' }
  };

  it('adds new messages to the conversation and updates the list in place', () => {
    setAccessToken('abc');
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    queryClient.setQueryData<ChatMessagePages>(getChatMessagesQueryKey(1), {
      pages: [{ data: [], nextCursor: null }],
      pageParams: [undefined]
    });
    queryClient.setQueryData(getChatListQueryKey(), listOf({ ...sara, id: 5 }, sara));
    renderHook(() => useChatSocket(), { wrapper });

    handlers.get('message:new')?.(incoming);

    const cached = queryClient.getQueryData<ChatMessagePages>(getChatMessagesQueryKey(1));
    expect(cached?.pages[0].data.map((m) => m.id)).toEqual([7]);
    const list = queryClient.getQueryData<ChatListPages>(getChatListQueryKey());
    expect(list?.pages[0].data.map((c) => c.id)).toEqual([1, 5]);
    expect(list?.pages[0].data[0].unreadCount).toBe(1);
    // Only the sidebar's unread total is refetched, not the list
    expect(invalidate).toHaveBeenCalledTimes(1);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: getGetUnreadTotalQueryKey() });
  });

  it('refetches a list that does not hold the chat yet', () => {
    setAccessToken('abc');
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    queryClient.setQueryData(getChatListQueryKey(), listOf({ ...sara, id: 5 }));
    renderHook(() => useChatSocket(), { wrapper });

    handlers.get('message:new')?.(incoming);

    expect(invalidate).toHaveBeenCalledWith({ queryKey: getChatListQueryKey(), exact: true });
  });

  it('applies presence updates to the chat list', () => {
    setAccessToken('abc');
    queryClient.setQueryData(getChatListQueryKey(), listOf(sara));
    renderHook(() => useChatSocket(), { wrapper });

    handlers.get('presence:update')?.({ userId: 2, online: true });

    const list = queryClient.getQueryData<ChatListPages>(getChatListQueryKey());
    expect(list?.pages[0].data[0].members[0].online).toBe(true);
  });

  it('replaces edited and deleted messages in the conversation and preview', () => {
    setAccessToken('abc');
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    const original = { ...incoming, editedAt: null, deleted: false };
    queryClient.setQueryData<ChatMessagePages>(getChatMessagesQueryKey(1), {
      pages: [{ data: [original], nextCursor: null }],
      pageParams: [undefined]
    });
    queryClient.setQueryData(getChatListQueryKey(), listOf({ ...sara, lastMessage: original }));
    renderHook(() => useChatSocket(), { wrapper });

    handlers.get('message:updated')?.({ ...original, content: 'edited', editedAt: 'x' });
    let cached = queryClient.getQueryData<ChatMessagePages>(getChatMessagesQueryKey(1));
    expect(cached?.pages[0].data[0].content).toBe('edited');
    const list = queryClient.getQueryData<ChatListPages>(getChatListQueryKey());
    expect(list?.pages[0].data[0].lastMessage?.content).toBe('edited');
    expect(invalidate).not.toHaveBeenCalled();

    handlers.get('message:updated')?.({ ...original, content: '', deleted: true });
    cached = queryClient.getQueryData<ChatMessagePages>(getChatMessagesQueryKey(1));
    expect(cached?.pages[0].data[0].deleted).toBe(true);
    // A deleted message might have been unread, so both counts are refetched
    expect(invalidate).toHaveBeenCalledWith({ queryKey: getGetUnreadTotalQueryKey() });
  });

  it('removes the chat when we leave it, and the member when someone else does', () => {
    setAccessToken('abc');
    queryClient.setQueryData(getCheckLoginStatusQueryKey(), { id: 1 });
    const group = {
      ...sara,
      id: 3,
      isGroup: true,
      members: [
        { id: 2, name: 'Sara', online: false },
        { id: 4, name: 'Omar', online: false }
      ]
    };
    queryClient.setQueryData(getChatListQueryKey(), listOf(group, sara));
    renderHook(() => useChatSocket(), { wrapper });

    handlers.get('chat:member-left')?.({ chatId: 3, userId: 4 });
    let list = queryClient.getQueryData<ChatListPages>(getChatListQueryKey());
    expect(list?.pages[0].data[0].members.map((m) => m.id)).toEqual([2]);

    handlers.get('chat:member-left')?.({ chatId: 3, userId: 1 });
    list = queryClient.getQueryData<ChatListPages>(getChatListQueryKey());
    expect(list?.pages[0].data.map((c) => c.id)).toEqual([1]);
  });

  it('tracks who is typing until their message arrives', () => {
    setAccessToken('abc');
    renderHook(() => useChatSocket(), { wrapper });

    handlers.get('typing')?.({ chatId: 1, userId: 2 });
    expect(getTypingUserIds(1)).toEqual([2]);

    handlers.get('message:new')?.(incoming);
    expect(getTypingUserIds(1)).toEqual([]);
  });
});
