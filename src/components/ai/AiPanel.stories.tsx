import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import AiPanel from './AiPanel';

const meta = {
  title: 'AI/AiPanel',
  component: AiPanel,
  args: {
    title: 'AI summary',
    isPending: false,
    text: '- Explains when `useEffect` runs\n- Shows how to clean up subscriptions\n\n**Takeaway:** return a cleanup function.',
    onClose: fn(),
    onRetry: fn()
  }
} satisfies Meta<typeof AiPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {};

export const Cached: Story = { args: { cached: true } };

export const Loading: Story = { args: { isPending: true, text: undefined } };

export const Error: Story = {
  args: { text: undefined, error: 'You have used all 50 AI requests for today' }
};
