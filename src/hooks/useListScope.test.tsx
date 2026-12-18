import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';
import { useListScope } from './useListScope';

const wrapperAt =
  (url: string) =>
  ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
  );

const useScopeAndSearch = () => {
  const [scope, setScope] = useListScope();
  return { scope, setScope, search: useLocation().search };
};

describe('useListScope', () => {
  it('defaults to all', () => {
    const { result } = renderHook(useScopeAndSearch, { wrapper: wrapperAt('/articles') });
    expect(result.current.scope).toBe('all');
  });

  it('reads mine from the URL and ignores unknown values', () => {
    expect(
      renderHook(useScopeAndSearch, { wrapper: wrapperAt('/articles?scope=mine') }).result.current
        .scope
    ).toBe('mine');
    expect(
      renderHook(useScopeAndSearch, { wrapper: wrapperAt('/articles?scope=nope') }).result.current
        .scope
    ).toBe('all');
  });

  it('writes mine to the URL, keeps other params, and drops it again for all', () => {
    const { result } = renderHook(useScopeAndSearch, { wrapper: wrapperAt('/articles?new=1') });
    act(() => result.current.setScope('mine'));
    expect(result.current.search).toBe('?new=1&scope=mine');
    act(() => result.current.setScope('all'));
    expect(result.current.search).toBe('?new=1');
  });
});
