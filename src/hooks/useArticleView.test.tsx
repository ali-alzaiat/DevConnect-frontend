import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ARTICLE_VIEW_QUERY, useArticleView } from './useArticleView';

const wrapper =
  (url: string) =>
  ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
  );

describe('useArticleView', () => {
  it('defaults to all', () => {
    const { result } = renderHook(() => useArticleView(), { wrapper: wrapper('/articles') });
    expect(result.current[0]).toBe('all');
  });

  it('reads the tab from the URL', () => {
    expect(
      renderHook(() => useArticleView(), { wrapper: wrapper('/articles?scope=mine') }).result
        .current[0]
    ).toBe('mine');
    expect(
      renderHook(() => useArticleView(), { wrapper: wrapper('/articles?status=drafts') }).result
        .current[0]
    ).toBe('drafts');
  });

  it('switches tabs', () => {
    const { result } = renderHook(() => useArticleView(), {
      wrapper: wrapper('/articles?scope=mine')
    });
    act(() => result.current[1]('scheduled'));
    expect(result.current[0]).toBe('scheduled');
    act(() => result.current[1]('all'));
    expect(result.current[0]).toBe('all');
  });

  it('asks drafts and scheduled lists for their status', () => {
    expect(ARTICLE_VIEW_QUERY.drafts).toEqual({ status: 'DRAFT' });
    expect(ARTICLE_VIEW_QUERY.scheduled).toEqual({ status: 'SCHEDULED' });
    expect(ARTICLE_VIEW_QUERY.all).toBeUndefined();
  });
});
