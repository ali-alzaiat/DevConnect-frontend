import { describe, it, expect } from 'vitest';
import { cn, getPersonId, getPersonName, readingMinutes } from './utils';

describe('cn utility', () => {
  it('deduplicates conflicting tailwind classes', () => {
    const result = cn('text-red-500', 'text-blue-500');
    expect(result).toBe('text-blue-500');
  });

  it('merges tailwind classes correctly', () => {
    const result = cn('px-2 py-1', 'px-4');
    expect(result).toContain('px-4');
    expect(result).toContain('py-1');
    expect(result).not.toContain('px-2');
  });

  it('handles conditional classes', () => {
    const shouldShow = false;
    const result = cn('base-class', shouldShow && 'hidden-class', 'extra-class');
    expect(result).toContain('base-class');
    expect(result).toContain('extra-class');
    expect(result).not.toContain('hidden-class');
  });
});

describe('getPersonName and getPersonId', () => {
  it('reads name and id from loosely typed people', () => {
    expect(getPersonName({ id: 3, name: 'Sara' })).toBe('Sara');
    expect(getPersonName({ id: 3 })).toBe('Unknown');
    expect(getPersonName(null, 'Nobody')).toBe('Nobody');
    expect(getPersonId({ id: 7 })).toBe(7);
    expect(getPersonId(undefined)).toBe(0);
  });
});

describe('readingMinutes', () => {
  it('rounds to whole minutes with a minimum of one', () => {
    expect(readingMinutes('')).toBe(1);
    expect(readingMinutes(Array(660).fill('word').join(' '))).toBe(3);
  });
});
