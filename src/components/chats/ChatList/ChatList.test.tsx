import { mockElementSize } from '@/test/mockElementSize';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ChatResponseDto } from '@/api/model';
import ChatList from './ChatList';

const chats: ChatResponseDto[] = [
  {
    id: 1,
    name: 'Sara Khaled',
    isGroup: false,
    members: [{ id: 2, name: 'Sara Khaled', online: true }],
    lastMessage: {
      id: 3,
      chatId: 1,
      content: 'See you at standup',
      createdAt: '2026-12-18T09:00:00Z',
      editedAt: null,
      deleted: false,
      author: { id: 2, name: 'Sara Khaled' }
    },
    unreadCount: 3,
    createdAt: '2026-12-18T09:00:00Z',
    updatedAt: '2026-12-18T09:00:00Z'
  }
];

mockElementSize();

describe('ChatList', () => {
  it('shows names and last messages when expanded', () => {
    render(<ChatList chats={chats} activeChatId={1} onSelect={vi.fn()} />);
    expect(screen.getByText('Sara Khaled')).toBeTruthy();
    expect(screen.getByText('See you at standup')).toBeTruthy();
    expect(screen.getByText('3')).toBeTruthy();
  });

  it('shows only avatars and unread badges when collapsed', () => {
    const onSelect = vi.fn();
    render(<ChatList chats={chats} activeChatId={1} onSelect={onSelect} collapsed />);
    expect(screen.queryByText('See you at standup')).toBeNull();
    expect(screen.getByLabelText('3 unread')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Sara Khaled' }));
    expect(onSelect).toHaveBeenCalledWith(1);
  });

  const many = Array.from({ length: 500 }, (_, i) => ({
    ...chats[0],
    id: i + 1,
    name: `Person ${i + 1}`,
    unreadCount: 0
  }));

  it('renders only the rows on screen, not the whole list', () => {
    render(<ChatList chats={many} activeChatId={null} onSelect={vi.fn()} />);
    const rows = screen.getAllByRole('listitem');
    expect(rows.length).toBeGreaterThan(5);
    expect(rows.length).toBeLessThan(40);
    expect(screen.queryByText('Person 500')).toBeNull();
  });

  it('loads more when the end of a short list is on screen', () => {
    const onLoadMore = vi.fn();
    render(
      <ChatList
        chats={chats}
        activeChatId={null}
        onSelect={vi.fn()}
        hasMore
        onLoadMore={onLoadMore}
      />
    );
    expect(onLoadMore).toHaveBeenCalled();
  });

  it('does not load more while far from the end', () => {
    const onLoadMore = vi.fn();
    render(
      <ChatList
        chats={many}
        activeChatId={null}
        onSelect={vi.fn()}
        hasMore
        onLoadMore={onLoadMore}
      />
    );
    expect(onLoadMore).not.toHaveBeenCalled();
  });

  it('says when the last message was deleted', () => {
    render(
      <ChatList
        chats={[
          { ...chats[0], lastMessage: { ...chats[0].lastMessage!, content: '', deleted: true } }
        ]}
        activeChatId={1}
        onSelect={vi.fn()}
      />
    );
    expect(screen.getByText('Message deleted')).toBeTruthy();
  });
});
