import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import BookmarkToggle from './BookmarkToggle';

const meta = {
  title: 'General/BookmarkToggle',
  component: BookmarkToggle,
  args: { onToggle: fn(), noun: 'article', saved: false }
} satisfies Meta<typeof BookmarkToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

/** On cards: a small icon button. */
export const Icon: Story = {};
export const IconSaved: Story = { args: { saved: true } };
/** On detail pages: icon and text. */
export const Label: Story = { args: { variant: 'label' } };
export const LabelSaved: Story = { args: { variant: 'label', saved: true } };
/** While the saved list is still loading. */
export const Loading: Story = { args: { disabled: true } };
