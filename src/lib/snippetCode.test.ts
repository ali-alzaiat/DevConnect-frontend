import { describe, expect, it } from 'vitest';
import { parseSnippetCode } from './snippetCode';

describe('parseSnippetCode', () => {
  it('returns plain code as it is', () => {
    expect(parseSnippetCode('const a = 1;\n')).toEqual({ code: 'const a = 1;', language: null });
  });

  it('unwraps a fenced block and reads its language', () => {
    expect(parseSnippetCode('```ts\nconst a = 1;\nconst b = 2;\n```')).toEqual({
      code: 'const a = 1;\nconst b = 2;',
      language: 'ts'
    });
  });

  it('handles a fence without a language and empty input', () => {
    expect(parseSnippetCode('```\nls -la\n```').language).toBeNull();
    expect(parseSnippetCode(undefined)).toEqual({ code: '', language: null });
  });
});
