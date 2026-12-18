import type { Meta, StoryObj } from '@storybook/react';
import SecretReveal from './SecretReveal';

const meta = {
  title: 'Developer/SecretReveal',
  component: SecretReveal,
  args: {
    label: 'Claude',
    secret: 'dc_pat_gloaBRM8wChYOQ2y8dY6mmbo168sO8tyK3x_CEypiwI'
  }
} satisfies Meta<typeof SecretReveal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ApiToken: Story = {};

export const WebhookSecret: Story = {
  args: { label: 'Signing secret', secret: 'whsec_f8OZ5laXjKgvoNWYFNQ9JrWhbirCS3aV' }
};
