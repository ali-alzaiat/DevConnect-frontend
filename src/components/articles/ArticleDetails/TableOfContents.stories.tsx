import type { Meta, StoryObj } from '@storybook/react';
import TableOfContents from './TableOfContents';

const meta = {
  title: 'Articles/TableOfContents',
  component: TableOfContents,
  decorators: [
    (Story) => (
      <div className="w-60 p-6">
        <Story />
      </div>
    )
  ],
  args: {
    entries: [
      { id: 'why', text: 'Why a series?', depth: 1 },
      { id: 'setup', text: 'Setup', depth: 1 },
      { id: 'install-prisma', text: 'Install Prisma', depth: 2 },
      { id: 'first-migration', text: 'The first migration', depth: 2 },
      { id: 'next-steps', text: 'Next steps', depth: 1 }
    ]
  }
} satisfies Meta<typeof TableOfContents>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
