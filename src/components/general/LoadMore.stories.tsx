import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import LoadMore from './LoadMore';

const meta = {
  title: 'General/LoadMore',
  component: LoadMore,
  args: {
    shown: 12,
    total: 30,
    hasNextPage: true,
    isFetchingNextPage: false,
    onLoadMore: fn(),
    noun: 'articles'
  }
} satisfies Meta<typeof LoadMore>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MoreToLoad: Story = {};

export const Loading: Story = { args: { shown: 24, isFetchingNextPage: true } };

export const WithoutTotal: Story = { args: { total: undefined } };

/** Everything is on screen, so nothing renders */
export const AllLoaded: Story = { args: { shown: 30, hasNextPage: false } };
