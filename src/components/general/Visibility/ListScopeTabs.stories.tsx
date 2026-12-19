import type { Meta, StoryObj } from '@storybook/react';
import ListScopeTabs from './ListScopeTabs';

const meta = {
  title: 'General/ListScopeTabs',
  component: ListScopeTabs,
  args: { value: 'all', onChange: () => {} }
} satisfies Meta<typeof ListScopeTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const All: Story = {};
export const Mine: Story = { args: { value: 'mine' } };
