export type DiffLine =
  | { type: 'same'; text: string; oldLine: number; newLine: number }
  | { type: 'removed'; text: string; oldLine: number }
  | { type: 'added'; text: string; newLine: number };

export type LineDiff = { lines: DiffLine[]; added: number; removed: number };

/** Above this many line pairs the diff skips matching and shows a full replace. */
const MAX_CELLS = 4_000_000;

const splitLines = (text: string): string[] => (text === '' ? [] : text.split('\n'));

/**
 * Line-by-line diff of two texts (longest common subsequence), in reading
 * order: for each change, removed lines come before the lines that replace them.
 * Line numbers start at 1.
 */
export const diffLines = (before: string, after: string): LineDiff => {
  const a = splitLines(before);
  const b = splitLines(after);

  // Trim the shared start and end so the table only covers what changed.
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }

  const lines: DiffLine[] = [];
  for (let i = 0; i < start; i++) {
    lines.push({ type: 'same', text: a[i], oldLine: i + 1, newLine: i + 1 });
  }

  const n = endA - start;
  const m = endB - start;
  let added = 0;
  let removed = 0;

  if (n * m > MAX_CELLS) {
    for (let i = start; i < endA; i++) lines.push({ type: 'removed', text: a[i], oldLine: i + 1 });
    for (let j = start; j < endB; j++) lines.push({ type: 'added', text: b[j], newLine: j + 1 });
    removed = n;
    added = m;
  } else {
    // lcs[i][j] = length of the longest common run of a[start+i..] and b[start+j..]
    const lcs = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        lcs[i][j] =
          a[start + i] === b[start + j]
            ? lcs[i + 1][j + 1] + 1
            : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < n || j < m) {
      const oldIdx = start + i;
      const newIdx = start + j;
      if (i < n && j < m && a[oldIdx] === b[newIdx]) {
        lines.push({ type: 'same', text: a[oldIdx], oldLine: oldIdx + 1, newLine: newIdx + 1 });
        i++;
        j++;
      } else if (j >= m || (i < n && lcs[i + 1][j] >= lcs[i][j + 1])) {
        lines.push({ type: 'removed', text: a[oldIdx], oldLine: oldIdx + 1 });
        removed++;
        i++;
      } else {
        lines.push({ type: 'added', text: b[newIdx], newLine: newIdx + 1 });
        added++;
        j++;
      }
    }
  }

  for (let k = 0; endA + k < a.length; k++) {
    lines.push({ type: 'same', text: a[endA + k], oldLine: endA + k + 1, newLine: endB + k + 1 });
  }

  return { lines, added, removed };
};
