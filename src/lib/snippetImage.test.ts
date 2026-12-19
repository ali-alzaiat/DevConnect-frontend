import { describe, expect, it } from 'vitest';
import { resolveTokenColor, snippetImageFileName } from './snippetImage';
import type { SnippetImagePalette } from './snippetImage.types';

const palette: SnippetImagePalette = {
  codeBackground: '#101517',
  foreground: '#d9dfdc',
  muted: '#7f8b87',
  border: '#2a3236',
  vars: { '--syntax-token-keyword': '#45c2ae' }
};

describe('resolveTokenColor', () => {
  it('reads CSS variables from the palette', () => {
    expect(resolveTokenColor('var(--syntax-token-keyword)', palette)).toBe('#45c2ae');
  });

  it('falls back to the variable default, then the foreground', () => {
    expect(resolveTokenColor('var(--syntax-token-string, #e3c46b)', palette)).toBe('#e3c46b');
    expect(resolveTokenColor('var(--syntax-token-string)', palette)).toBe('#d9dfdc');
    expect(resolveTokenColor(undefined, palette)).toBe('#d9dfdc');
  });

  it('keeps plain colors as they are', () => {
    expect(resolveTokenColor('#ff0000', palette)).toBe('#ff0000');
  });
});

describe('snippetImageFileName', () => {
  it('makes a readable slug', () => {
    expect(snippetImageFileName('useDebounce.ts')).toBe('usedebounce-ts.png');
    expect(snippetImageFileName('Retry with backoff (Python)')).toBe(
      'retry-with-backoff-python.png'
    );
  });

  it('falls back when nothing is left', () => {
    expect(snippetImageFileName('!!!')).toBe('snippet.png');
  });
});
