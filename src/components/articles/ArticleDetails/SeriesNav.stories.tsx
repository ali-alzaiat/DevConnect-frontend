import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { MemoryRouter } from 'react-router';
import SeriesNav from './SeriesNav';

const meta = {
  title: 'Articles/SeriesNav',
  component: SeriesNav,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <div className="max-w-3xl p-6">
          <Story />
        </div>
      </MemoryRouter>
    )
  ],
  args: {
    currentId: 2,
    series: {
      id: 9,
      title: 'Building a NestJS API',
      description: 'From an empty folder to a deployed API in four parts.',
      authorId: 1,
      position: 2,
      articles: [
        { id: 1, title: 'Project setup and the first module' },
        { id: 2, title: 'Wiring Prisma and MySQL' },
        { id: 3, title: 'Auth with JWT and refresh tokens' },
        { id: 4, title: 'Shipping it with Docker' }
      ]
    }
  }
} satisfies Meta<typeof SeriesNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Reader: Story = {};

export const Author: Story = { args: { onManage: fn() } };
