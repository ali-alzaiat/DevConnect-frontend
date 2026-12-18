import { useEffect, useRef, type RefObject } from 'react';

/**
 * Calls `onVisible` whenever the element scrolls into view inside `root`
 * (or the viewport). Used to load more items when a list reaches its end.
 */
export function useOnVisible<T extends Element>(
  onVisible: () => void,
  { enabled = true, root }: { enabled?: boolean; root?: RefObject<Element | null> } = {}
): RefObject<T | null> {
  const ref = useRef<T>(null);
  const callback = useRef(onVisible);
  useEffect(() => {
    callback.current = onVisible;
  });

  useEffect(() => {
    const element = ref.current;
    if (!enabled || !element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) callback.current();
      },
      { root: root?.current ?? null, rootMargin: '120px' }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [enabled, root]);

  return ref;
}
