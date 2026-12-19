import type { Meta, StoryObj } from '@storybook/react';
import PageSkeleton from './PageSkeleton';

const meta = {
  title: 'General/PageSkeleton',
  component: PageSkeleton,
  parameters: { layout: 'fullscreen' }
} satisfies Meta<typeof PageSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Lists and grids: Home, Projects, Articles, Snippets, Explore. */
export const Grid: Story = { args: { variant: 'grid' } };

/** One long column: an article, a profile, Preferences. */
export const Reading: Story = { args: { variant: 'reading' } };

/** Full width: a project board or chat. */
export const Board: Story = { args: { variant: 'board' } };
