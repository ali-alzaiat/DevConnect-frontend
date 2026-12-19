import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import type { CommentReplyDto } from '@/api/model';
import CommentItem from './CommentItem';

const base: CommentReplyDto = {
  id: 1,
  body: 'Nice approach. Have you tried `useDeferredValue` for the search box?\n\n```ts\nconst q = useDeferredValue(query);\n```',
  author: { id: 2, name: 'Grace Hopper' },
  parentId: null,
  createdAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
  editedAt: null,
  deleted: false,
  canEdit: false,
  canDelete: false
};

const meta = {
  title: 'Comments/CommentItem',
  component: CommentItem,
  decorators: [
    (Story) => (
      <ul className="max-w-xl p-6">
        <Story />
      </ul>
    )
  ],
  args: { comment: base, onEdit: fn(), onDelete: fn(), onReply: fn() }
} satisfies Meta<typeof CommentItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SomeoneElses: Story = {};

export const Yours: Story = {
  args: {
    comment: { ...base, canEdit: true, canDelete: true, editedAt: new Date().toISOString() }
  }
};

export const AsItemOwner: Story = {
  args: { comment: { ...base, canDelete: true } }
};

export const Deleted: Story = {
  args: { comment: { ...base, deleted: true, body: '', author: null } }
};
