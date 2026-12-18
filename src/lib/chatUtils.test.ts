import { describe, it, expect, vi, afterEach } from 'vitest';
import type { ChatResponseDto, ChatMessageDto } from '@/api/model';
import type { ChatListPages, ChatMessagePages } from '@/components/chats/types';
import {
  appendMessageToPages,
  applyIncomingMessage,
  applyPresenceUpdate,
  flattenChatPages,
  flattenMessagePages,
  setChatUnreadCount,
  formatChatListTime,
  getChatStatus,
  applyMessageUpdate,
  formatTyping,
  getMessagePreview,
  removeChatFromPages,
  removeChatMember,
  replaceMessageInPages
} from './chatUtils';

const message = (id: number): ChatMessageDto => ({
  id,
  chatId: 1,
  content: `m${id}`,
  createdAt: '2026-12-18T09:00:00Z',
  editedAt: null,
  deleted: false,
  author: { id: 2, name: 'Sara' }
});

const pages = (...ids: number[][]): ChatMessagePages => ({
  pages: ids.map((group) => ({ data: group.map(message), nextCursor: null })),
  pageParams: ids.map(() => undefined)
});

const chat = (overrides: Partial<ChatResponseDto> = {}): ChatResponseDto => ({
  id: 1,
  name: 'Sara',
  isGroup: false,
  members: [{ id: 2, name: 'Sara', online: false }],
  lastMessage: null,
  unreadCount: 0,
  createdAt: '2026-12-18T09:00:00Z',
  updatedAt: '2026-12-18T09:00:00Z',
  ...overrides
});

const chatPages = (...groups: ChatResponseDto[][]): ChatListPages => ({
  pages: groups.map((data) => ({ data, nextCursor: null })),
  pageParams: groups.map(() => undefined)
});

describe('chatUtils', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  describe('formatChatListTime', () => {
    it('shows the time for today and "Yesterday" for yesterday', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 11, 18, 12, 0));
      expect(formatChatListTime(new Date(2026, 11, 18, 9, 42))).toBe('09:42');
      expect(formatChatListTime(new Date(2026, 11, 17, 9, 42))).toBe('Yesterday');
      expect(formatChatListTime(new Date(2026, 0, 5, 9, 42))).toBe('05/01/2026');
    });
  });

  describe('appendMessageToPages', () => {
    it('appends to the newest page', () => {
      const result = appendMessageToPages(pages([3, 4], [1, 2]), message(5));
      expect(result?.pages[0].data.map((m) => m.id)).toEqual([3, 4, 5]);
      expect(result?.pages[1].data.map((m) => m.id)).toEqual([1, 2]);
    });

    it('ignores a message that is already cached', () => {
      const original = pages([3, 4]);
      expect(appendMessageToPages(original, message(4))).toBe(original);
    });

    it('leaves an empty cache alone', () => {
      expect(appendMessageToPages(undefined, message(1))).toBeUndefined();
    });
  });

  it('flattenMessagePages returns oldest first across pages', () => {
    expect(flattenMessagePages(pages([3, 4], [1, 2])).map((m) => m.id)).toEqual([1, 2, 3, 4]);
    expect(flattenMessagePages(undefined)).toEqual([]);
  });

  it('applyPresenceUpdate flips the member in every chat they are in', () => {
    const result = applyPresenceUpdate(chatPages([chat()], [chat({ id: 2, members: [] })]), {
      userId: 2,
      online: true
    });
    expect(result?.pages[0].data[0].members[0].online).toBe(true);
    expect(result?.pages[1].data[0].members).toEqual([]);
  });

  it('flattenChatPages drops duplicates across pages', () => {
    expect(
      flattenChatPages(chatPages([chat({ id: 1 })], [chat({ id: 1 }), chat({ id: 2 })])).map(
        (c) => c.id
      )
    ).toEqual([1, 2]);
  });

  it('setChatUnreadCount changes only that chat', () => {
    const result = setChatUnreadCount(
      chatPages([chat({ id: 1, unreadCount: 4 }), chat({ id: 2, unreadCount: 1 })]),
      1,
      0
    );
    expect(result?.pages[0].data.map((c) => c.unreadCount)).toEqual([0, 1]);
  });

  describe('applyIncomingMessage', () => {
    const list = () =>
      chatPages([chat({ id: 3 }), chat({ id: 4 })], [chat({ id: 1, unreadCount: 2 })]);

    it('moves the chat to the top with the new preview and one more unread', () => {
      const result = applyIncomingMessage(list(), message(9), 1);
      expect(result?.pages[0].data.map((c) => c.id)).toEqual([1, 3, 4]);
      expect(result?.pages[1].data).toEqual([]);
      expect(result?.pages[0].data[0]).toMatchObject({
        lastMessage: { id: 9 },
        unreadCount: 3,
        updatedAt: '2026-12-18T09:00:00Z'
      });
    });

    it('does not add an unread for my own message', () => {
      const mine = { ...message(9), author: { id: 1, name: 'Me' } };
      expect(applyIncomingMessage(list(), mine, 1)?.pages[0].data[0].unreadCount).toBe(2);
    });

    it('counts the same message only once', () => {
      const once = applyIncomingMessage(list(), message(9), 1);
      expect(applyIncomingMessage(once!, message(9), 1)).toBe(once);
    });

    it('returns null when the chat is not loaded', () => {
      expect(applyIncomingMessage(list(), { ...message(9), chatId: 42 }, 1)).toBeNull();
    });
  });

  describe('getChatStatus', () => {
    it('shows online or offline for direct chats', () => {
      expect(getChatStatus(chat())).toBe('Offline');
      expect(getChatStatus(chat({ members: [{ id: 2, name: 'Sara', online: true }] }))).toBe(
        'Online'
      );
    });

    it('counts members for groups', () => {
      const group = chat({
        isGroup: true,
        members: [
          { id: 2, name: 'Sara', online: true },
          { id: 3, name: 'Omar', online: false }
        ]
      });
      expect(getChatStatus(group)).toBe('3 members, 1 online');
    });
  });

  describe('edits, deletes and leaving', () => {
    it('replaceMessageInPages swaps the message wherever it is', () => {
      const result = replaceMessageInPages(pages([3, 4], [1, 2]), {
        ...message(1),
        content: 'new'
      });
      expect(result?.pages[1].data[0].content).toBe('new');
      expect(result?.pages[0].data.map((m) => m.content)).toEqual(['m3', 'm4']);
    });

    it('applyMessageUpdate changes the preview only if it is the last message', () => {
      const list = chatPages([
        chat({ lastMessage: message(4) }),
        chat({ id: 2, lastMessage: message(9) })
      ]);
      const result = applyMessageUpdate(list, { ...message(4), content: '', deleted: true });
      expect(result?.pages[0].data[0].lastMessage?.deleted).toBe(true);
      expect(result?.pages[0].data[1].lastMessage?.content).toBe('m9');
    });

    it('getMessagePreview hides deleted messages', () => {
      expect(getMessagePreview(null)).toBe('No messages yet');
      expect(getMessagePreview(message(1))).toBe('m1');
      expect(getMessagePreview({ ...message(1), deleted: true })).toBe('Message deleted');
    });

    it('removeChatFromPages and removeChatMember', () => {
      const group = chat({
        id: 3,
        isGroup: true,
        members: [
          { id: 2, name: 'Sara', online: true },
          { id: 4, name: 'Omar', online: false }
        ]
      });
      const list = chatPages([group, chat()]);
      expect(removeChatFromPages(list, 3)?.pages[0].data.map((c) => c.id)).toEqual([1]);
      expect(removeChatMember(list, 3, 4)?.pages[0].data[0].members.map((m) => m.id)).toEqual([2]);
    });
  });

  it('formatTyping names up to two people', () => {
    expect(formatTyping([])).toBeNull();
    expect(formatTyping(['Sara'])).toBe('Sara is typing...');
    expect(formatTyping(['Sara', 'Omar'])).toBe('Sara and Omar are typing...');
    expect(formatTyping(['Sara', 'Omar', 'Lina'])).toBe('3 people are typing...');
  });
});
