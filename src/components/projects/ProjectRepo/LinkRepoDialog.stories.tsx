import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import LinkRepoDialog from './LinkRepoDialog';

const meta = {
  title: 'Projects/LinkRepoDialog',
  component: LinkRepoDialog,
  args: { open: true, onOpenChange: fn(), onSave: fn(() => Promise.resolve()) }
} satisfies Meta<typeof LinkRepoDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NotLinked: Story = {};

export const AlreadyLinked: Story = {
  args: { repoUrl: 'https://github.com/ali-alzaiat/devconnect-frontend' }
};

export const Saving: Story = {
  args: { repoUrl: 'https://github.com/ali-alzaiat/devconnect-frontend', isPending: true }
};
