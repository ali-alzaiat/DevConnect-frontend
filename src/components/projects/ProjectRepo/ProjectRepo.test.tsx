import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ProjectRepoSummary from './ProjectRepoSummary';
import LinkRepoDialog from './LinkRepoDialog';

const repoUrl = 'https://github.com/nestjs/nest';

describe('ProjectRepoSummary', () => {
  it('shows stars, language and the latest commit', () => {
    render(
      <ProjectRepoSummary
        repoUrl={repoUrl}
        summary={{
          status: 'ok',
          repoUrl,
          fullName: 'nestjs/nest',
          stars: 70500,
          language: 'TypeScript',
          lastCommit: {
            sha: 'abc1234',
            message: 'fix(core): handle edge case',
            date: new Date().toISOString(),
            author: 'kamil',
            url: `${repoUrl}/commit/abc1234`
          },
          fetchedAt: new Date().toISOString()
        }}
      />
    );
    expect(screen.getByRole('link', { name: 'nestjs/nest' }).getAttribute('href')).toBe(repoUrl);
    expect(screen.getByText('70.5K')).toBeTruthy();
    expect(screen.getByText('TypeScript')).toBeTruthy();
    expect(screen.getByText('fix(core): handle edge case')).toBeTruthy();
  });

  it('keeps the link and explains when GitHub cannot see the repo', () => {
    render(
      <ProjectRepoSummary
        repoUrl={repoUrl}
        summary={{ status: 'not_found', repoUrl, fullName: 'nestjs/nest', fetchedAt: '' }}
      />
    );
    expect(screen.getByRole('link', { name: 'nestjs/nest' })).toBeTruthy();
    expect(screen.getByText(/may be private/)).toBeTruthy();
  });
});

describe('LinkRepoDialog', () => {
  it('saves what was pasted as the canonical address', async () => {
    const onSave = vi.fn(() => Promise.resolve());
    render(<LinkRepoDialog open onOpenChange={vi.fn()} onSave={onSave} />);
    fireEvent.change(screen.getByLabelText('Repository'), {
      target: { value: 'github.com/nestjs/nest.git' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(repoUrl));
  });

  it('explains when the text is not a GitHub repository', () => {
    const onSave = vi.fn(() => Promise.resolve());
    render(<LinkRepoDialog open onOpenChange={vi.fn()} onSave={onSave} />);
    fireEvent.change(screen.getByLabelText('Repository'), {
      target: { value: 'https://gitlab.com/a/b' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText(/Paste a GitHub repository address/)).toBeTruthy();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('unlinks an existing repository', async () => {
    const onSave = vi.fn(() => Promise.resolve());
    render(<LinkRepoDialog open repoUrl={repoUrl} onOpenChange={vi.fn()} onSave={onSave} />);
    fireEvent.click(screen.getByRole('button', { name: 'Unlink' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(null));
  });
});
