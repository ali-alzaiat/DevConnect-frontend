import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import type { Visibility } from '@/api/model';
import VisibilityMenu from './VisibilityMenu';

const meta = {
  title: 'General/VisibilityMenu',
  component: VisibilityMenu,
  args: { value: 'PRIVATE', onChange: () => Promise.resolve() }
} satisfies Meta<typeof VisibilityMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

const Controlled = ({ value: initial, pending }: { value: Visibility; pending?: boolean }) => {
  const [value, setValue] = useState<Visibility>(initial);
  return (
    <VisibilityMenu value={value} pending={pending} onChange={async (next) => setValue(next)} />
  );
};

export const Private: Story = { render: (args) => <Controlled {...args} /> };
export const Unlisted: Story = {
  args: { value: 'UNLISTED' },
  render: (args) => <Controlled {...args} />
};
export const Saving: Story = {
  args: { pending: true },
  render: (args) => <Controlled {...args} />
};
