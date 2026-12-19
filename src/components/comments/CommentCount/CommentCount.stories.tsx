import type { Meta, StoryObj } from '@storybook/react';
import CommentCount from './CommentCount';

const meta = {
  title: 'Comments/CommentCount',
  component: CommentCount,
  args: { count: 12 }
} satisfies Meta<typeof CommentCount>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Some: Story = {};
export const One: Story = { args: { count: 1 } };
/** Renders nothing, so cards stay clean */
export const None: Story = { args: { count: 0 } };
