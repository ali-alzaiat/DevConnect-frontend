import type { Meta, StoryObj } from '@storybook/react';
import { LabelColor } from '@/api/model';
import LabelChip from './LabelChip';

const meta = {
  title: 'Projects/LabelChip',
  component: LabelChip,
  args: { name: 'frontend', color: 'blue' }
} satisfies Meta<typeof LabelChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllColors: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {Object.values(LabelColor).map((color) => (
        <LabelChip key={color} name={color} color={color} />
      ))}
    </div>
  )
};
