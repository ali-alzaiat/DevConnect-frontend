import type { Meta, StoryObj } from '@storybook/react';
import ActivityHeatmap from './ActivityHeatmap';

/** A made-up year: busier on weekdays, with a quiet summer */
const days = Array.from({ length: 371 }, (_, i) => {
  const date = new Date(Date.UTC(2025, 11, 13 + i));
  const weekday = date.getUTCDay();
  const summer = date.getUTCMonth() >= 6 && date.getUTCMonth() <= 7;
  const seed = (i * 7919) % 11;
  const count = summer || weekday === 0 || weekday === 6 ? (seed > 8 ? 1 : 0) : seed % 5;
  return {
    date: date.toISOString().slice(0, 10),
    articles: count > 3 ? 1 : 0,
    snippets: count > 1 ? 1 : 0,
    tasks: Math.max(0, count - 2)
  };
}).filter((d) => d.articles + d.snippets + d.tasks > 0);

const meta = {
  title: 'Profile/ActivityHeatmap',
  component: ActivityHeatmap,
  args: { isMe: true }
} satisfies Meta<typeof ActivityHeatmap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Busy: Story = {
  args: {
    activity: {
      from: '2025-12-13',
      to: '2026-12-18',
      total: days.reduce((sum, d) => sum + d.articles + d.snippets + d.tasks, 0),
      days
    }
  }
};
export const Empty: Story = {
  args: { isMe: false, activity: { from: '2025-12-13', to: '2026-12-18', total: 0, days: [] } }
};
export const Loading: Story = { args: { isLoading: true } };
