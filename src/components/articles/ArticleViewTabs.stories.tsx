import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ArticleViewTabs from './ArticleViewTabs';
import type { ArticleView } from './types';

const meta = {
  title: 'Articles/ArticleViewTabs',
  component: ArticleViewTabs,
  args: { value: 'all', onChange: () => {} }
} satisfies Meta<typeof ArticleViewTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

const Controlled = ({ value: initial }: { value: ArticleView }) => {
  const [value, setValue] = useState<ArticleView>(initial);
  return <ArticleViewTabs value={value} onChange={setValue} />;
};

export const All: Story = { render: (args) => <Controlled {...args} /> };
export const Drafts: Story = {
  args: { value: 'drafts' },
  render: (args) => <Controlled {...args} />
};
