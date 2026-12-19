import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import CommentComposer from './CommentComposer';

const meta = {
  title: 'Comments/CommentComposer',
  component: CommentComposer,
  decorators: [
    (Story) => (
      <div className="max-w-xl p-6">
        <Story />
      </div>
    )
  ],
  args: { label: 'Write a comment', onSubmit: fn(async () => undefined) }
} satisfies Meta<typeof CommentComposer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Reply: Story = {
  args: { label: 'Reply', placeholder: 'Write a reply', submitLabel: 'Reply', onCancel: fn() }
};

export const Sending: Story = {
  args: { initialValue: 'Thanks for sharing!', pending: true }
};
