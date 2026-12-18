import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import type { Visibility } from '@/api/model';
import VisibilityField from './VisibilityField';

const meta = {
  title: 'General/VisibilityField',
  component: VisibilityField,
  args: { value: 'PRIVATE', onChange: () => {}, noun: 'article' }
} satisfies Meta<typeof VisibilityField>;

export default meta;
type Story = StoryObj<typeof meta>;

const Controlled = (args: { value: Visibility; noun?: string; disabled?: boolean }) => {
  const [value, setValue] = useState<Visibility>(args.value);
  return <VisibilityField {...args} value={value} onChange={setValue} />;
};

export const PrivateByDefault: Story = { render: (args) => <Controlled {...args} /> };
export const Public: Story = {
  args: { value: 'PUBLIC' },
  render: (args) => <Controlled {...args} />
};
export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => <Controlled {...args} />
};
