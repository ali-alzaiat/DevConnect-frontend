import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import type { ChatResponseDto } from '@/api/model';
import ChatList from './ChatList';

const now = new Date().toISOString();

const chats: ChatResponseDto[] = [
  {
    id: 1,
    name: 'Sara Khaled',
    isGroup: false,
    members: [{ id: 2, name: 'Sara Khaled', online: true }],
    lastMessage: {
      id: 3,
      chatId: 1,
      content: 'Sounds good, I will review the PR today.',
      createdAt: now,
      editedAt: null,
      deleted: false,
      author: { id: 2, name: 'Sara Khaled' }
    },
    unreadCount: 2,
    createdAt: now,
    updatedAt: now
  },
  {
    id: 2,
    name: 'Dev Team',
    isGroup: true,
    members: [
      { id: 3, name: 'Omar Fathy', online: false },
      { id: 2, name: 'Sara Khaled', online: true }
    ],
    lastMessage: null,
    unreadCount: 0,
    createdAt: now,
    updatedAt: now
  }
];

const meta = {
  title: 'Chats/ChatList',
  component: ChatList,
  args: { onSelect: fn(), activeChatId: 1, chats }
} satisfies Meta<typeof ChatList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { chats: [], activeChatId: null }
};

export const Collapsed: Story = {
  args: { collapsed: true },
  decorators: [
    (Story) => (
      <div className="w-16">
        <Story />
      </div>
    )
  ]
};

export const ManyChats: Story = {
  args: {
    activeChatId: null,
    hasMore: true,
    chats: Array.from({ length: 5000 }, (_, i) => ({
      ...chats[0],
      id: i + 1,
      name: `Person ${i + 1}`,
      unreadCount: i % 7 === 0 ? 1 : 0
    }))
  },
  decorators: [
    (Story) => (
      <div className="flex flex-col w-72 h-[480px]">
        <Story />
      </div>
    )
  ]
};
