import { describe, expect, it } from 'vitest';
import { highlightCode } from './highlighter';

describe('highlightCode', () => {
  it('colors code with the app syntax variables, one array per line', async () => {
    const lines = await highlightCode('const a = 1;\n// done', 'typescript');
    expect(lines).toHaveLength(2);
    const keyword = lines?.[0].find((token) => token.content === 'const');
    expect(keyword?.color).toBe('var(--syntax-token-keyword)');
    expect(lines?.[1][0].color).toBe('var(--syntax-token-comment)');
  });

  it('leaves plain text and unset languages uncolored', async () => {
    expect(await highlightCode('hello', 'plaintext')).toBeNull();
    expect(await highlightCode('hello', null)).toBeNull();
  });
});
