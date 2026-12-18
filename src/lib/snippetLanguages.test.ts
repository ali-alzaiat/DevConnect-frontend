import { describe, expect, it } from 'vitest';
import { SnippetLanguage } from '@/api/model';
import {
  SNIPPET_LANGUAGE_LABELS,
  snippetLanguageLabel,
  toSnippetLanguage
} from './snippetLanguages';

describe('toSnippetLanguage', () => {
  it('keeps listed languages', () => {
    expect(toSnippetLanguage('typescript')).toBe('typescript');
    expect(toSnippetLanguage(' Python ')).toBe('python');
  });

  it('maps common fence names', () => {
    expect(toSnippetLanguage('ts')).toBe('typescript');
    expect(toSnippetLanguage('sh')).toBe('bash');
    expect(toSnippetLanguage('yml')).toBe('yaml');
    expect(toSnippetLanguage('c#')).toBe('csharp');
  });

  it('returns null for unknown or missing names', () => {
    expect(toSnippetLanguage('cobol')).toBeNull();
    expect(toSnippetLanguage('')).toBeNull();
    expect(toSnippetLanguage(null)).toBeNull();
    expect(toSnippetLanguage('constructor')).toBeNull();
  });
});

describe('snippetLanguageLabel', () => {
  it('labels known languages and keeps unknown ones as written', () => {
    expect(snippetLanguageLabel('cpp')).toBe('C++');
    expect(snippetLanguageLabel('ts')).toBe('TypeScript');
    expect(snippetLanguageLabel('cobol')).toBe('cobol');
    expect(snippetLanguageLabel(undefined)).toBeNull();
  });

  it('has a label for every language the API accepts', () => {
    expect(Object.keys(SNIPPET_LANGUAGE_LABELS).sort()).toEqual(
      Object.values(SnippetLanguage).sort()
    );
  });
});
