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
    messages: [
      {
        id: 1,
        chatId: 1,
        content: 'Hey! Did you push the auth changes?',
        createdAt: now,
        author: { id: 2, name: 'Sara Khaled' }
      },
      {
        id: 2,
        chatId: 1,
        content: 'Yes, PR is open. CI should be green soon.',
        createdAt: now,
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
