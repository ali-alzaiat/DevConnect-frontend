import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import ArticleContent from './ArticleContent';

const getSnippet = vi.fn();

vi.mock('@/api/generated/snippets/snippets', () => ({
  useGetSnippetById: (...args: unknown[]) => getSnippet(...args)
}));

const renderArticle = (markdown: string) =>
  render(
    <MemoryRouter>
      <ArticleContent markdown={markdown} />
    </MemoryRouter>
  );

describe('ArticleContent', () => {
  beforeEach(() => {
    getSnippet.mockReset();
  });

  it('replaces a snippet tag on its own line with the snippet', () => {
    getSnippet.mockReturnValue({
      data: {
        id: 7,
        name: 'useDebounce.ts',
        description: 'Debounce a value',
        code: 'const a = 1;',
        language: 'typescript'
      },
      isLoading: false,
      isError: false
    });
    renderArticle('Intro text.\n\n{% snippet 7 %}\n\nOutro.');

    expect(getSnippet.mock.calls[0][0]).toBe(7);
    expect(screen.getByText('useDebounce.ts')).toBeTruthy();
    expect(screen.getByText('const a = 1;')).toBeTruthy();
    expect(screen.getByRole('link', { name: /open snippet/i }).getAttribute('href')).toBe(
      '/snippets/7'
    );
    expect(screen.getByText('Intro text.')).toBeTruthy();
  });

  it('shows a placeholder when the reader cannot open the snippet', () => {
    getSnippet.mockReturnValue({ data: undefined, isLoading: false, isError: true });
    renderArticle('{% snippet 9 %}');

    expect(screen.getByText(/isn't available/)).toBeTruthy();
  });

  it('keeps tags inside sentences and code blocks as text', () => {
    renderArticle('Write `{% snippet 3 %}` to embed.\n\n```\n{% snippet 4 %}\n```');

    expect(getSnippet).not.toHaveBeenCalled();
    expect(screen.getByText('{% snippet 3 %}')).toBeTruthy();
    expect(screen.getByText('{% snippet 4 %}')).toBeTruthy();
  });
});
