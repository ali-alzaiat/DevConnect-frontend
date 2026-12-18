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
      author: { id: 2, name: 'Sara Khaled' }
    },
    unreadCount: 3,
    createdAt: '2026-12-18T09:00:00Z',
    updatedAt: '2026-12-18T09:00:00Z'
  }
];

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
});
