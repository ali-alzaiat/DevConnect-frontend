import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import FollowButton from './FollowButton';

const meta = {
  title: 'General/FollowButton',
  component: FollowButton,
  args: {
    label: 'Sara',
    isFollowing: false,
    onToggle: () => Promise.resolve({ isFollowing: true, followerCount: 1 })
  }
} satisfies Meta<typeof FollowButton>;

export default meta;
type Story = StoryObj<typeof meta>;

const Controlled = ({ isFollowing: initial, ...rest }: Parameters<typeof FollowButton>[0]) => {
  const [isFollowing, setFollowing] = useState(initial);
  return (
    <FollowButton
      {...rest}
      isFollowing={isFollowing}
      onToggle={async (was) => {
        setFollowing(!was);
        return { isFollowing: !was, followerCount: was ? 0 : 1 };
      }}
    />
  );
};

export const NotFollowing: Story = { render: (args) => <Controlled {...args} /> };
export const Following: Story = {
  args: { isFollowing: true },
  render: (args) => <Controlled {...args} />
};
export const Small: Story = { args: { size: 'sm' }, render: (args) => <Controlled {...args} /> };
export const Saving: Story = { args: { pending: true } };
