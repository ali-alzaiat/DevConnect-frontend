import { createHighlighterCore, createCssVariablesTheme, type HighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import type { LanguageInput, ThemedToken } from 'shiki';
import type { SnippetLanguage } from '@/api/model';

/**
 * Colors come from CSS variables (`--syntax-token-*` in index.css), so one
 * theme follows light and dark mode and stays on the app's own palette.
 */
const THEME = createCssVariablesTheme({
  name: 'devconnect',
  variablePrefix: '--syntax-',
  fontStyle: true
});

/**
 * Each grammar is its own chunk, fetched the first time a snippet in that
 * language is shown. Vite needs the import paths spelled out to split them.
 */
const GRAMMARS: Record<Exclude<SnippetLanguage, 'plaintext'>, () => LanguageInput> = {
  bash: () => import('shiki/langs/bash.mjs'),
  c: () => import('shiki/langs/c.mjs'),
  cpp: () => import('shiki/langs/cpp.mjs'),
  csharp: () => import('shiki/langs/csharp.mjs'),
  css: () => import('shiki/langs/css.mjs'),
  dart: () => import('shiki/langs/dart.mjs'),
  dockerfile: () => import('shiki/langs/dockerfile.mjs'),
  go: () => import('shiki/langs/go.mjs'),
  graphql: () => import('shiki/langs/graphql.mjs'),
  html: () => import('shiki/langs/html.mjs'),
  java: () => import('shiki/langs/java.mjs'),
  javascript: () => import('shiki/langs/javascript.mjs'),
  json: () => import('shiki/langs/json.mjs'),
  jsx: () => import('shiki/langs/jsx.mjs'),
  kotlin: () => import('shiki/langs/kotlin.mjs'),
  markdown: () => import('shiki/langs/markdown.mjs'),
  php: () => import('shiki/langs/php.mjs'),
  python: () => import('shiki/langs/python.mjs'),
  ruby: () => import('shiki/langs/ruby.mjs'),
  rust: () => import('shiki/langs/rust.mjs'),
  scss: () => import('shiki/langs/scss.mjs'),
  sql: () => import('shiki/langs/sql.mjs'),
  swift: () => import('shiki/langs/swift.mjs'),
  tsx: () => import('shiki/langs/tsx.mjs'),
  typescript: () => import('shiki/langs/typescript.mjs'),
  xml: () => import('shiki/langs/xml.mjs'),
  yaml: () => import('shiki/langs/yaml.mjs')
};

let highlighter: Promise<HighlighterCore> | null = null;
const loading = new Map<string, Promise<void>>();

const getHighlighter = () => {
  highlighter ??= createHighlighterCore({
    themes: [THEME],
    langs: [],
    engine: createJavaScriptRegexEngine({ forgiving: true })
  });
  return highlighter;
};

const loadLanguage = async (core: HighlighterCore, language: keyof typeof GRAMMARS) => {
  let pending = loading.get(language);
  if (!pending) {
    pending = core.loadLanguage(GRAMMARS[language]());
    loading.set(language, pending);
  }
  await pending;
};

/**
 * Splits code into colored tokens, one array per line. Returns null for plain
 * text, so callers keep showing the uncolored code.
 */
export const highlightCode = async (
  code: string,
  language: SnippetLanguage | null
): Promise<ThemedToken[][] | null> => {
  if (!language || language === 'plaintext') return null;
  const core = await getHighlighter();
  await loadLanguage(core, language);
  return core.codeToTokensBase(code, { lang: language, theme: THEME.name });
};
