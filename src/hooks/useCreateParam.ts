import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

/**
 * Keeps a page's "create" dialog open state in the URL (?new=1), so the
 * top bar and the command menu can open it from anywhere by linking to it.
 */
export const useCreateParam = (): [boolean, (open: boolean) => void] => {
  const [params, setParams] = useSearchParams();
  const open = params.get('new') === '1';
  const setOpen = useCallback(
    (next: boolean) => {
      setParams(
        (prev) => {
          const updated = new URLSearchParams(prev);
          if (next) updated.set('new', '1');
          else updated.delete('new');
          return updated;
        },
        { replace: true }
      );
    },
    [setParams]
  );
  return [open, setOpen];
};
