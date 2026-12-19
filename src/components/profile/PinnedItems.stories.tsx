import type { Meta, StoryObj } from '@storybook/react';
import PinnedItems from './PinnedItems';

const meta = {
  title: 'Profile/PinnedItems',
  component: PinnedItems,
  args: { isMe: false, onEdit: () => {} }
} satisfies Meta<typeof PinnedItems>;

export default meta;
type Story = StoryObj<typeof meta>;

const updatedAt = '2026-12-18T10:00:00Z';

export const Visitor: Story = {
  args: {
    pins: [
      {
        kind: 'PROJECT',
        id: 11,
        title: 'Realtime chat',
        description: 'Socket.IO chat with typing and read receipts',
        visibility: 'PUBLIC',
        updatedAt
      },
      {
        kind: 'ARTICLE',
        id: 21,
        title: 'Theming with CSS variables',
        description: null,
        visibility: 'PUBLIC',
        updatedAt
      },
      {
        kind: 'SNIPPET',
        id: 31,
        title: 'useDebouncedValue',
        description: 'A tiny React hook',
        visibility: 'PUBLIC',
        updatedAt
      }
    ]
  }
};
/** Your own view flags pins that other people can't see */
export const OwnerWithPrivatePin: Story = {
  args: {
    isMe: true,
    pins: [
      {
        kind: 'ARTICLE',
        id: 22,
        title: 'Draft: migrations',
        description: null,
        visibility: 'PRIVATE',
        updatedAt
      }
    ]
  }
};
export const OwnerEmpty: Story = { args: { isMe: true, pins: [] } };
