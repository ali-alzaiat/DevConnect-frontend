import { describe, expect, it } from 'vitest';
import { parseSnippetEmbed, snippetEmbedTag } from './snippetEmbed';

describe('snippetEmbed', () => {
  it('builds a tag that parses back to the same id', () => {
    expect(snippetEmbedTag(42)).toBe('{% snippet 42 %}');
    expect(parseSnippetEmbed(snippetEmbedTag(42))).toBe(42);
  });

  it('accepts loose spacing and case', () => {
    expect(parseSnippetEmbed('  {%snippet   7%} ')).toBe(7);
    expect(parseSnippetEmbed('{% SNIPPET 7 %}')).toBe(7);
  });

  it('ignores text that is not exactly one tag', () => {
    expect(parseSnippetEmbed('See {% snippet 7 %}')).toBeNull();
    expect(parseSnippetEmbed('{% snippet abc %}')).toBeNull();
    expect(parseSnippetEmbed('{% snippet 0 %}')).toBeNull();
    expect(parseSnippetEmbed('{% gist 7 %}')).toBeNull();
  });
});
