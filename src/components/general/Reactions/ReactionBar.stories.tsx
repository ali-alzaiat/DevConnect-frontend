import type { Meta, StoryObj } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ReactionBar from './ReactionBar';

const meta = {
  title: 'General/ReactionBar',
  component: ReactionBar,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    )
  ],
  args: { target: 'article', id: 1 }
} satisfies Meta<typeof ReactionBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NoReactions: Story = {
  args: { reactions: { counts: { LIKE: 0, INSIGHTFUL: 0, FIRE: 0 }, mine: [] } }
};
export const SomeReactions: Story = {
  args: { reactions: { counts: { LIKE: 12, INSIGHTFUL: 3, FIRE: 5 }, mine: [] } }
};
export const YouReacted: Story = {
  args: {
    reactions: { counts: { LIKE: 12, INSIGHTFUL: 4, FIRE: 5 }, mine: ['LIKE', 'INSIGHTFUL'] }
  }
};
export const Loading: Story = { args: { reactions: undefined } };
