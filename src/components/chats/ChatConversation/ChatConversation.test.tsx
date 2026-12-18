import { mockElementSize } from '@/test/mockElementSize';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ChatResponseDto, ChatMessageDto } from '@/api/model';
import ChatConversation from './ChatConversation';

const chat: ChatResponseDto = {
  id: 1,
  name: 'Sara Khaled',
  isGroup: false,
  members: [{ id: 2, name: 'Sara Khaled', online: true }],
  lastMessage: null,
  unreadCount: 0,
  createdAt: '2026-12-18T09:00:00Z',
  updatedAt: '2026-12-18T09:00:00Z'
};

const messages: ChatMessageDto[] = [
  {
    id: 1,
    chatId: 1,
    content: 'Did you push the auth changes?',
    createdAt: '2026-12-18T09:30:00Z',
    editedAt: null,
    deleted: false,
    author: { id: 2, name: 'Sara Khaled' }
  },
  {
    id: 2,
    chatId: 1,
    content: 'Yes, PR is open.',
    createdAt: '2026-12-18T09:35:00Z',
    editedAt: null,
    deleted: false,
    author: { id: 1, name: 'Me' }
  }
];

mockElementSize();

describe('ChatConversation', () => {
  it('renders messages and the online status', () => {
    render(<ChatConversation chat={chat} messages={messages} currentUserId={1} onSend={vi.fn()} />);
    expect(screen.getByText('Did you push the auth changes?')).toBeTruthy();
    expect(screen.getByText('Yes, PR is open.')).toBeTruthy();
    expect(screen.getByText('Online')).toBeTruthy();
  });

  it('sends the trimmed draft on Enter and clears the input', () => {
    const onSend = vi.fn();
    render(<ChatConversation chat={chat} messages={messages} currentUserId={1} onSend={onSend} />);
    const input = screen.getByLabelText('Message') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '  hello  ' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onSend).toHaveBeenCalledWith('hello');
    expect(input.value).toBe('');
  });

  it('does not send blank messages', () => {
    const onSend = vi.fn();
    render(<ChatConversation chat={chat} messages={[]} currentUserId={1} onSend={onSend} />);
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: '   ' } });
    fireEvent.click(screen.getByLabelText('Send message'));
    expect(onSend).not.toHaveBeenCalled();
    expect(screen.getByText('No messages yet')).toBeTruthy();
  });

  it('loads earlier messages when scrolled near the top', () => {
    const onLoadOlder = vi.fn();
    render(
      <ChatConversation
        chat={chat}
        messages={messages}
        currentUserId={1}
        hasOlder
        onLoadOlder={onLoadOlder}
        onSend={vi.fn()}
      />
    );
    expect(screen.queryByRole('button', { name: /earlier messages/i })).toBeNull();
    const list = screen.getByLabelText('Messages');
    list.scrollTop = 1000;
    fireEvent.scroll(list);
    expect(onLoadOlder).not.toHaveBeenCalled();
    list.scrollTop = 50;
    fireEvent.scroll(list);
    expect(onLoadOlder).toHaveBeenCalledTimes(1);
  });

  it('shows a loading line while earlier messages load', () => {
    render(
      <ChatConversation
        chat={chat}
        messages={messages}
        currentUserId={1}
        hasOlder
        isLoadingOlder
        onSend={vi.fn()}
      />
    );
    expect(screen.getByRole('status').textContent).toBe('Loading earlier messages...');
  });

  it('edits your own message inline', () => {
    const onEdit = vi.fn();
    render(
      <ChatConversation
        chat={chat}
        messages={messages}
        currentUserId={1}
        onSend={vi.fn()}
        onEdit={onEdit}
      />
    );
    // Only your own message has an edit button
    const buttons = screen.getAllByRole('button', { name: 'Edit message' });
    expect(buttons).toHaveLength(1);
    fireEvent.click(buttons[0]);
    const input = screen.getByRole('textbox', { name: 'Edit message' });
    fireEvent.change(input, { target: { value: ' Yes, merged. ' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onEdit).toHaveBeenCalledWith(2, 'Yes, merged.');
  });

  it('asks before deleting a message', () => {
    const onDelete = vi.fn();
    render(
      <ChatConversation
        chat={chat}
        messages={messages}
        currentUserId={1}
        onSend={vi.fn()}
        onDelete={onDelete}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Delete message' }));
    expect(onDelete).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledWith(2);
  });

  it('shows deleted and edited messages', () => {
    render(
      <ChatConversation
        chat={chat}
        messages={[
          { ...messages[0], content: '', deleted: true },
          { ...messages[1], editedAt: '2026-12-18T09:40:00Z' }
        ]}
        currentUserId={1}
        onSend={vi.fn()}
        onEdit={vi.fn()}
      />
    );
    expect(screen.getByText('This message was deleted')).toBeTruthy();
    expect(screen.getByText(/edited/)).toBeTruthy();
  });

  it('shows who is typing and reports your own typing', () => {
    const onTyping = vi.fn();
    render(
      <ChatConversation
        chat={chat}
        messages={messages}
        currentUserId={1}
        onSend={vi.fn()}
        onTyping={onTyping}
        typingNames={['Sara Khaled']}
      />
    );
    expect(screen.getByText('Sara Khaled is typing...')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'h' } });
    expect(onTyping).toHaveBeenCalled();
  });

  it('offers to leave group chats only, after confirming', () => {
    const onLeave = vi.fn();
    const { rerender } = render(
      <ChatConversation
        chat={chat}
        messages={messages}
        currentUserId={1}
        onSend={vi.fn()}
        onLeave={onLeave}
      />
    );
    expect(screen.queryByRole('button', { name: 'Leave group' })).toBeNull();

    rerender(
      <ChatConversation
        chat={{ ...chat, name: 'Backend team', isGroup: true }}
        messages={messages}
        currentUserId={1}
        onSend={vi.fn()}
        onLeave={onLeave}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Leave group' }));
    expect(screen.getByText('Leave Backend team?')).toBeTruthy();
    const confirm = screen.getAllByRole('button', { name: 'Leave group' }).at(-1)!;
    fireEvent.click(confirm);
    expect(onLeave).toHaveBeenCalledTimes(1);
  });
});
