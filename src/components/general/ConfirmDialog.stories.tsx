import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import ConfirmDialog from './ConfirmDialog';

const meta = {
  title: 'General/ConfirmDialog',
  component: ConfirmDialog,
  args: {
    open: true,
    title: 'Delete message?',
    description: "Everyone in the chat will see that a message was deleted. This can't be undone.",
    confirmText: 'Delete',
    onConfirm: fn(),
    onCancel: fn()
  }
} satisfies Meta<typeof ConfirmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Destructive: Story = {};

export const Default: Story = {
  args: {
    title: 'Archive project?',
    description: 'You can restore it later from the archive.',
    confirmText: 'Archive',
    variant: 'default'
  }
};

export const Pending: Story = { args: { isPending: true } };
