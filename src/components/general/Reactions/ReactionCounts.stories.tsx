import type { Meta, StoryObj } from '@storybook/react';
import ReactionCounts from './ReactionCounts';

const meta = {
  title: 'General/ReactionCounts',
  component: ReactionCounts
} satisfies Meta<typeof ReactionCounts>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Some: Story = {
  args: { reactions: { counts: { LIKE: 12, INSIGHTFUL: 0, FIRE: 5 }, mine: [] } }
};
export const YouReacted: Story = {
  args: { reactions: { counts: { LIKE: 12, INSIGHTFUL: 1, FIRE: 5 }, mine: ['FIRE'] } }
};
/** Nothing renders when nobody reacted */
export const Empty: Story = {
  args: { reactions: { counts: { LIKE: 0, INSIGHTFUL: 0, FIRE: 0 }, mine: [] } }
};
