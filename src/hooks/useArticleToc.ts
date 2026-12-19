import { useLayoutEffect, useState, type RefObject } from 'react';
import { buildToc } from '@/lib/articleToc';
import type { TocEntry } from '@/components/articles/types';

const HEADINGS = 'h1, h2, h3';

/**
 * Reads the rendered headings of an article body, gives each one an id to
 * link to, and returns them as table of contents entries. Reading the DOM
 * (instead of parsing the markdown again) keeps the list and the ids in step
 * with whatever the markdown renderer produced.
 *
 * @param containerRef the element the markdown is rendered into
 * @param content the markdown source, so the list refreshes when it changes
 */
export const useArticleToc = (
  containerRef: RefObject<HTMLElement | null>,
  content: string | undefined
): TocEntry[] => {
  const [entries, setEntries] = useState<TocEntry[]>([]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) {
      setEntries([]);
      return;
    }
    const elements = Array.from(container.querySelectorAll<HTMLHeadingElement>(HEADINGS));
    const toc = buildToc(
      elements.map((el) => ({ level: Number(el.tagName[1]), text: el.textContent ?? '' }))
    );
    elements.forEach((el, index) => {
      el.id = toc[index].id;
    });
    setEntries(toc);
  }, [containerRef, content]);

  return entries;
};
