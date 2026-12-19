import type { Meta, StoryObj } from '@storybook/react';
import VisibilityBadge from './VisibilityBadge';

const meta = {
  title: 'General/VisibilityBadge',
  component: VisibilityBadge
} satisfies Meta<typeof VisibilityBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Private: Story = { args: { visibility: 'PRIVATE' } };
export const Unlisted: Story = { args: { visibility: 'UNLISTED' } };
/** Cards hide the public badge; detail pages pass showPublic. */
export const Public: Story = { args: { visibility: 'PUBLIC', showPublic: true } };
