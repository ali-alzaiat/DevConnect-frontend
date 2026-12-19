import type { Meta, StoryObj } from '@storybook/react';
import ArticleStatusBadge from './ArticleStatusBadge';

const meta = {
  title: 'Articles/ArticleStatusBadge',
  component: ArticleStatusBadge,
  args: { status: 'DRAFT' }
} satisfies Meta<typeof ArticleStatusBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Draft: Story = {};
export const Scheduled: Story = {
  args: {
    status: 'SCHEDULED',
    publishAt: new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString()
  }
};
/** Published articles show no badge. */
export const Published: Story = { args: { status: 'PUBLISHED' } };
