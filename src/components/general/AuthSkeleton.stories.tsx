import type { Meta, StoryObj } from '@storybook/react';
import AuthSkeleton from './AuthSkeleton';

const meta = {
  title: 'General/AuthSkeleton',
  component: AuthSkeleton,
  parameters: { layout: 'fullscreen' }
} satisfies Meta<typeof AuthSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
