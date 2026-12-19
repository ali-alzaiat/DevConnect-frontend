import type { Meta, StoryObj } from '@storybook/react';
import PublishingBanner from './PublishingBanner';

const meta = {
  title: 'Articles/PublishingBanner',
  component: PublishingBanner,
  args: {
    status: 'DRAFT',
    onPublishNow: () => Promise.resolve(),
    onSchedule: () => Promise.resolve(),
    onMoveToDrafts: () => Promise.resolve()
  }
} satisfies Meta<typeof PublishingBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Draft: Story = {};
export const Scheduled: Story = {
  args: {
    status: 'SCHEDULED',
    publishAt: new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString()
  }
};
export const Saving: Story = { args: { pending: true } };
export const Failing: Story = {
  args: { onPublishNow: () => Promise.reject(new Error('Network error')) }
};
