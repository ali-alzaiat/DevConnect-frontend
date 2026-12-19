import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import type { SnippetRevisionDTO } from '@/api/model';
import SnippetHistory from './SnippetHistory';

const mutate = vi.fn();
let revisions: SnippetRevisionDTO[] = [];

vi.mock('@/api/generated/snippets/snippets', () => ({
  useGetSnippetRevisions: () => ({ data: revisions, isLoading: false, isError: false })
}));
vi.mock('@/hooks/api/useRestoreSnippetRevision', () => ({
  useRestoreSnippetRevision: () => ({ mutate, isPending: false })
}));

const version = (number: number, code: string, extra: Partial<SnippetRevisionDTO> = {}) => ({
  id: 100 + number,
  number,
  name: 'debounce',
  code,
  language: 'typescript' as const,
  author: { id: 1, name: 'Ali Alzaiat' },
  createdAt: '2026-12-18T09:00:00Z',
  ...extra
});

describe('SnippetHistory', () => {
  beforeEach(() => {
    mutate.mockReset();
    revisions = [
      version(3, 'const a = 1;\nconst b = 2;', { restoredFrom: 1, name: 'debounce helper' }),
      version(2, 'const a = 2;'),
      version(1, 'const a = 1;')
    ];
  });

  it('lists versions newest first and shows what the current one changed', () => {
    render(<SnippetHistory snippetId={7} canEdit />);
    const items = within(screen.getByRole('navigation', { name: 'Versions' })).getAllByRole(
      'button'
    );
    expect(items.map((b) => b.textContent)).toEqual([
      expect.stringContaining('Version 3'),
      expect.stringContaining('Version 2'),
      expect.stringContaining('Version 1')
    ]);
    expect(screen.getByText('Restored version 1')).toBeTruthy();
    expect(screen.getByText('What this save changed since version 2')).toBeTruthy();
    expect(screen.getByText('debounce helper')).toBeTruthy();
    // No restore for the version that is already current
    expect(screen.queryByRole('button', { name: /Restore this version/ })).toBeNull();
  });

  it('restores an older version after confirming', () => {
    render(<SnippetHistory snippetId={7} canEdit />);
    fireEvent.click(screen.getByRole('button', { name: /Version 1/ }));
    fireEvent.click(screen.getByRole('button', { name: /Restore this version/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Restore' }));
    expect(mutate).toHaveBeenCalledWith({ id: 7, revisionId: 101 }, expect.anything());
  });

  it('compares an older version with the current one', () => {
    render(<SnippetHistory snippetId={7} canEdit />);
    fireEvent.click(screen.getByRole('button', { name: /Version 2/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Current version' }));
    expect(screen.getByText('What changed from version 2 to the current version 3')).toBeTruthy();
  });

  it('hides restore from people who can only view', () => {
    render(<SnippetHistory snippetId={7} canEdit={false} />);
    fireEvent.click(screen.getByRole('button', { name: /Version 1/ }));
    expect(screen.queryByRole('button', { name: /Restore this version/ })).toBeNull();
  });
});
