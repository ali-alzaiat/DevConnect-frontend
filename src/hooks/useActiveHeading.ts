import { useEffect, useState } from 'react';

/**
 * Tracks which heading the reader is in: the last one that has scrolled past
 * the top fifth of the screen. Returns its id, or the first id before any.
 */
export const useActiveHeading = (ids: string[]): string | undefined => {
  const key = ids.join('|');
  // Remember which heading list the active id belongs to, so a new article
  // starts at its first heading without resetting state inside the effect
  const [state, setState] = useState<{ key: string; id: string }>();

  useEffect(() => {
    const list = key ? key.split('|') : [];
    if (list.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const setActive = (id: string) => setState({ key, id });
    const elements = list
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    const visible = new Set<string>();

    const observer = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          if (record.isIntersecting) visible.add(record.target.id);
          else visible.delete(record.target.id);
        }
        // Prefer the first heading inside the reading band; when none is,
        // keep the last one that scrolled above it
        const inBand = list.find((id) => visible.has(id));
        if (inBand) {
          setActive(inBand);
          return;
        }
        const above = elements.filter((el) => el.getBoundingClientRect().top < 0).pop();
        if (above) setActive(above.id);
      },
      { rootMargin: '0px 0px -80% 0px' }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [key]);

  return state?.key === key ? state.id : ids[0];
};
