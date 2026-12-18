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
    author: { id: 2, name: 'Sara Khaled' }
  },
  {
    id: 2,
    chatId: 1,
    content: 'Yes, PR is open.',
    createdAt: '2026-12-18T09:35:00Z',
    author: { id: 1, name: 'Me' }
  }
];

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

  it('loads earlier messages when the top of the list scrolls into view', () => {
    let trigger: IntersectionObserverCallback = () => {};
    const original = globalThis.IntersectionObserver;
    globalThis.IntersectionObserver = class {
      constructor(cb: IntersectionObserverCallback) {
        trigger = cb;
      }
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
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
    trigger([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
    expect(onLoadOlder).toHaveBeenCalledTimes(1);
    globalThis.IntersectionObserver = original;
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
});
