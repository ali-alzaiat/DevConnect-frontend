import { describe, it, expect, vi, afterEach } from 'vitest';
import type { ChatResponseDto, MessageResponseDto } from '@/api/model';
import type { ChatMessagePages } from '@/components/chats/types';
import {
  appendMessageToPages,
  applyPresenceUpdate,
  flattenMessagePages,
  formatChatListTime,
  getChatStatus
} from './chatUtils';

const message = (id: number): MessageResponseDto => ({
  id,
  chatId: 1,
  content: `m${id}`,
  createdAt: '2026-12-18T09:00:00Z',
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
    const result = applyPresenceUpdate([chat(), chat({ id: 2, members: [] })], {
      userId: 2,
      online: true
    });
    expect(result?.[0].members[0].online).toBe(true);
    expect(result?.[1].members).toEqual([]);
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
});
