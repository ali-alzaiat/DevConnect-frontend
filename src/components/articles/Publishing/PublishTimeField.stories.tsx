import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { defaultScheduleTime } from '@/lib/publishing';
import PublishTimeField from './PublishTimeField';

const meta = {
  title: 'Articles/PublishTimeField',
  component: PublishTimeField,
  args: { value: defaultScheduleTime(), onChange: () => {} }
} satisfies Meta<typeof PublishTimeField>;

export default meta;
type Story = StoryObj<typeof meta>;

const Controlled = ({ error }: { error?: string }) => {
  const [value, setValue] = useState(defaultScheduleTime());
  return <PublishTimeField value={value} onChange={setValue} error={error} />;
};

export const Default: Story = { render: (args) => <Controlled {...args} /> };
export const WithError: Story = {
  args: { error: 'Pick a time at least a minute from now.' },
  render: (args) => <Controlled {...args} />
};
