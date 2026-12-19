import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import ArticleDetails from './ArticleDetails';

const getArticle = vi.fn();

vi.mock('@/api/generated/articles/articles', () => ({
  useGetArticleById: (...args: unknown[]) => getArticle(...args)
}));

// The dialogs aren't under test here and need a query client
vi.mock('./EditArticleDialog', () => ({ default: () => null }));
vi.mock('./DeleteArticleDialog', () => ({ default: () => null }));
vi.mock('./ManageSeriesDialog', () => ({ default: () => null }));

const baseArticle = {
  id: 2,
  title: 'Part two',
  description: 'Wiring the database',
  author: { id: 1, name: 'Ali' },
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
  permission: 'OWNER'
};

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/articles/2']}>
      <Routes>
        <Route path="/articles/:id" element={<ArticleDetails />} />
      </Routes>
    </MemoryRouter>
  );

describe('ArticleDetails', () => {
  beforeEach(() => getArticle.mockReset());

  it('shows the series parts and links to the next and previous parts', () => {
    getArticle.mockReturnValue({
      isLoading: false,
      isError: false,
      data: {
        ...baseArticle,
        content: 'Just text.',
        seriesId: 9,
        series: {
          id: 9,
          title: 'Building an API',
          authorId: 1,
          position: 2,
          articles: [
            { id: 1, title: 'Part one' },
            { id: 2, title: 'Part two' },
            { id: 3, title: 'Part three' }
          ]
        }
      }
    });
    renderPage();

    const series = screen.getByRole('region', { name: 'Series: Building an API' });
    expect(within(series).getByText('Part 2 of 3')).toBeTruthy();
    expect(
      within(series)
        .getByRole('link', { name: /Part two/ })
        .getAttribute('aria-current')
    ).toBe('page');

    const pager = screen.getByRole('navigation', { name: 'More in this series' });
    expect(
      within(pager)
        .getByRole('link', { name: /Part one/ })
        .getAttribute('href')
    ).toBe('/articles/1');
    expect(
      within(pager)
        .getByRole('link', { name: /Part three/ })
        .getAttribute('href')
    ).toBe('/articles/3');
  });

  it('lists the headings once an article has three or more', () => {
    getArticle.mockReturnValue({
      isLoading: false,
      isError: false,
      data: {
        ...baseArticle,
        content: '## Setup\n\ntext\n\n### Install Prisma\n\ntext\n\n## Setup\n\ntext'
      }
    });
    renderPage();

    const [toc] = screen.getAllByRole('navigation', { name: 'Table of contents' });
    const links = within(toc).getAllByRole('link');
    expect(links.map((l) => l.textContent)).toEqual(['Setup', 'Install Prisma', 'Setup']);
    expect(links.map((l) => l.getAttribute('href'))).toEqual([
      '#setup',
      '#install-prisma',
      '#setup-1'
    ]);
    expect(document.getElementById('install-prisma')?.tagName).toBe('H3');
  });

  it('has no table of contents for short articles', () => {
    getArticle.mockReturnValue({
      isLoading: false,
      isError: false,
      data: { ...baseArticle, content: '## One\n\n## Two' }
    });
    renderPage();

    expect(screen.queryByRole('navigation', { name: 'Table of contents' })).toBeNull();
  });
});
