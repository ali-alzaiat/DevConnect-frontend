import type { Meta, StoryObj } from '@storybook/react';
import ProjectRepoSummary from './ProjectRepoSummary';

const repoUrl = 'https://github.com/ali-alzaiat/devconnect-frontend';
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

const meta = {
  title: 'Projects/ProjectRepoSummary',
  component: ProjectRepoSummary,
  args: { repoUrl }
} satisfies Meta<typeof ProjectRepoSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = {
  args: { isLoading: true }
};

export const Linked: Story = {
  args: {
    summary: {
      status: 'ok',
      repoUrl,
      fullName: 'ali-alzaiat/devconnect-frontend',
      stars: 1284,
      forks: 40,
      openIssues: 3,
      language: 'TypeScript',
      archived: false,
      lastCommit: {
        sha: 'a1b2c3d',
        message: 'feat(projects): link a GitHub repository',
        date: daysAgo(2),
        author: 'ali-alzaiat',
        url: `${repoUrl}/commit/a1b2c3d`
      },
      fetchedAt: daysAgo(0)
    }
  }
};

export const EmptyRepo: Story = {
  args: {
    summary: {
      status: 'ok',
      repoUrl,
      fullName: 'ali-alzaiat/devconnect-frontend',
      stars: 0,
      language: null,
      lastCommit: null,
      fetchedAt: daysAgo(0)
    }
  }
};

export const PrivateOrMissing: Story = {
  args: {
    summary: {
      status: 'not_found',
      repoUrl,
      fullName: 'ali-alzaiat/devconnect-frontend',
      fetchedAt: daysAgo(0)
    }
  }
};

export const GithubUnavailable: Story = {
  args: {
    summary: {
      status: 'unavailable',
      repoUrl,
      fullName: 'ali-alzaiat/devconnect-frontend',
      fetchedAt: daysAgo(0)
    }
  }
};
