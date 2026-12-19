/** One heading of an article, as listed in its table of contents. */
export type TocEntry = {
  /** The heading element's id, used as the link target. */
  id: string;
  text: string;
  /** 1 for the outermost heading level the article uses, 2 for the next, and so on. */
  depth: number;
};

/** What the author picked in the series field of the article form. */
export type SeriesChoice =
  | { kind: 'none' }
  | { kind: 'existing'; id: number }
  | { kind: 'new'; title: string };
