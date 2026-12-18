import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import type { ChatResponseDto } from '@/api/model';
import ChatConversation from './ChatConversation';

const now = new Date().toISOString();

const chat: ChatResponseDto = {
  id: 1,
  name: 'Sara Khaled',
  isGroup: false,
  members: [{ id: 2, name: 'Sara Khaled', online: true }],
  lastMessage: null,
  unreadCount: 0,
  createdAt: now,
  updatedAt: now
};

const meta = {
  title: 'Chats/ChatConversation',
  component: ChatConversation,
  args: {
    chat,
    currentUserId: 1,
    onSend: fn(),
    onLoadOlder: fn(),
    onTyping: fn(),
    onEdit: fn(),
    onDelete: fn(),
    onLeave: fn(),
    messages: [
      {
        id: 1,
        chatId: 1,
        content: 'Hey! Did you push the auth changes?',
        createdAt: now,
        editedAt: null,
        deleted: false,
        author: { id: 2, name: 'Sara Khaled' }
      },
      {
        id: 2,
        chatId: 1,
        content: 'Yes, PR is open. CI should be green soon.',
        createdAt: now,
        editedAt: now,
        deleted: false,
        author: { id: 1, name: 'Me' }
      }
    ]
  },
  decorators: [
    (Story) => (
      <div className="flex h-[480px]">
        <Story />
      </div>
    )
  ]
} satisfies Meta<typeof ChatConversation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {};

export const WithOlderMessages: Story = { args: { hasOlder: true } };

export const Loading: Story = { args: { isLoading: true, messages: [] } };

export const Empty: Story = { args: { messages: [] } };

export const Error: Story = { args: { isError: true, messages: [] } };

export const Typing: Story = { args: { typingNames: ['Sara Khaled'] } };

export const WithDeletedMessage: Story = {
  args: {
    messages: [
      {
        id: 1,
        chatId: 1,
        content: '',
        createdAt: now,
        editedAt: null,
        deleted: true,
        author: { id: 2, name: 'Sara Khaled' }
      }
    ]
  }
};

export const Group: Story = {
  args: {
    chat: {
      ...chat,
      name: 'Backend team',
      isGroup: true,
      members: [
        { id: 2, name: 'Sara Khaled', online: true },
        { id: 3, name: 'Omar Nabil', online: false }
      ]
    }
  }
};

export const LongHistory: Story = {
  args: {
    hasOlder: true,
    messages: Array.from({ length: 2000 }, (_, i) => ({
      id: i + 1,
      chatId: 1,
      content: `Message ${i + 1}`,
      createdAt: now,
      editedAt: null,
      deleted: false,
      author: i % 2 ? { id: 1, name: 'Me' } : { id: 2, name: 'Sara Khaled' }
    }))
  }
};
