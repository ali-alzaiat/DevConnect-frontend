import { describe, expect, it } from 'vitest';
import { skeletonVariantFor } from './pageSkeleton';

describe('skeletonVariantFor', () => {
  it.each([
    ['/', 'grid'],
    ['/home', 'grid'],
    ['/projects', 'grid'],
    ['/articles', 'grid'],
    ['/snippets', 'grid'],
    ['/snippets/12', 'grid'],
    ['/explore', 'grid'],
    ['/unknown/page', 'grid']
  ])('uses the grid skeleton for %s', (path, variant) => {
    expect(skeletonVariantFor(path)).toBe(variant);
  });

  it.each([
    ['/articles/4', 'reading'],
    ['/users/7', 'reading'],
    ['/profile', 'reading'],
    ['/settings', 'reading'],
    ['/settings/', 'reading']
  ])('uses the reading skeleton for %s', (path, variant) => {
    expect(skeletonVariantFor(path)).toBe(variant);
  });

  it.each([
    ['/projects/3', 'board'],
    ['/chats', 'board']
  ])('uses the board skeleton for %s', (path, variant) => {
    expect(skeletonVariantFor(path)).toBe(variant);
  });
});
