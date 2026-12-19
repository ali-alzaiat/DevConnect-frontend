import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import CoverImageField from './CoverImageField';
import type { CoverChange } from '@/hooks/api/useArticleCover';

const SAMPLE_COVER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400"><rect width="800" height="400" fill="#0b6e62"/><circle cx="620" cy="120" r="140" fill="#f6d84a"/></svg>'
  );

const meta = {
  title: 'Articles/CoverImageField',
  component: CoverImageField,
  args: { value: undefined, onChange: () => {} }
} satisfies Meta<typeof CoverImageField>;

export default meta;
type Story = StoryObj<typeof meta>;

const Controlled = (props: Parameters<typeof CoverImageField>[0]) => {
  const [value, setValue] = useState<CoverChange>(props.value);
  return <CoverImageField {...props} value={value} onChange={setValue} />;
};

export const Empty: Story = { render: (args) => <Controlled {...args} /> };

export const WithCover: Story = {
  args: { currentUrl: SAMPLE_COVER },
  render: (args) => <Controlled {...args} />
};

export const Disabled: Story = { args: { currentUrl: SAMPLE_COVER, disabled: true } };
