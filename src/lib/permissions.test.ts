import { describe, expect, it } from 'vitest';
import { canChangeVisibility, canEditItem } from './permissions';

describe('canChangeVisibility', () => {
  it('lets owners and admins change who can see an item', () => {
    expect(canChangeVisibility('OWNER')).toBe(true);
    expect(canChangeVisibility('ADMIN')).toBe(true);
  });

  it('keeps editors and readers out, even though editors can edit', () => {
    expect(canEditItem('EDIT')).toBe(true);
    expect(canChangeVisibility('EDIT')).toBe(false);
    expect(canChangeVisibility('SHARE')).toBe(false);
    expect(canChangeVisibility('VIEW')).toBe(false);
    expect(canChangeVisibility(undefined)).toBe(false);
  });
});
