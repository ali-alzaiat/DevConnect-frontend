import { describe, expect, it } from 'vitest';
import { diffLines } from './lineDiff';

describe('diffLines', () => {
  it('marks nothing when the texts match', () => {
    const diff = diffLines('a\nb', 'a\nb');
    expect(diff.added).toBe(0);
    expect(diff.removed).toBe(0);
    expect(diff.lines.map((l) => l.type)).toEqual(['same', 'same']);
  });

  it('shows a changed line as removed then added, with line numbers', () => {
    const diff = diffLines('a\nb\nc', 'a\nB\nc');
    expect(diff.lines).toEqual([
      { type: 'same', text: 'a', oldLine: 1, newLine: 1 },
      { type: 'removed', text: 'b', oldLine: 2 },
      { type: 'added', text: 'B', newLine: 2 },
      { type: 'same', text: 'c', oldLine: 3, newLine: 3 }
    ]);
    expect(diff.added).toBe(1);
    expect(diff.removed).toBe(1);
  });

  it('keeps line numbers right after inserted lines', () => {
    const diff = diffLines('a\nz', 'a\nx\ny\nz');
    expect(diff.lines.at(-1)).toEqual({ type: 'same', text: 'z', oldLine: 2, newLine: 4 });
    expect(diff.added).toBe(2);
  });

  it('handles empty texts on either side', () => {
    expect(diffLines('', 'a\nb').added).toBe(2);
    expect(diffLines('a', '').removed).toBe(1);
    expect(diffLines('', '').lines).toEqual([]);
  });

  it('finds the moved middle of a longer change', () => {
    const diff = diffLines('1\n2\n3\n4', '0\n2\n3\n5');
    expect(diff.lines.filter((l) => l.type === 'same').map((l) => l.text)).toEqual(['2', '3']);
    expect(diff.added).toBe(2);
    expect(diff.removed).toBe(2);
  });
});
