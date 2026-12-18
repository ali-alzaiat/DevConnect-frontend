import { ExploreTab } from './types';

/**
 * Divisible by 2 and 3, so the last page fills whole rows of the grid.
 */
export const PAGE_SIZE = 12;

export const tabs: { value: ExploreTab; label: string }[] = [
  { value: 'users', label: 'People' },
  { value: 'projects', label: 'Projects' },
  { value: 'articles', label: 'Articles' },
  { value: 'snippets', label: 'Snippets' }
];
