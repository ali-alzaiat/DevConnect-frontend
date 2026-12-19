import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { ListScope } from '@/api/model';

/**
 * Keeps a list page's "All / Mine" choice in the URL (?scope=mine), so the
 * back button and shared links keep it. "all" is the default and is left out.
 */
export const useListScope = (): [ListScope, (scope: ListScope) => void] => {
  const [params, setParams] = useSearchParams();
  const scope = params.get('scope') === ListScope.mine ? ListScope.mine : ListScope.all;
  const setScope = useCallback(
    (next: ListScope) => {
      setParams(
        (prev) => {
          const updated = new URLSearchParams(prev);
          if (next === ListScope.mine) updated.set('scope', next);
          else updated.delete('scope');
          return updated;
        },
        { replace: true }
      );
    },
    [setParams]
  );
  return [scope, setScope];
};
