import { SnippetLanguage } from '@/api/model';

/** Display names for the languages a snippet can be saved as, in picker order. */
export const SNIPPET_LANGUAGE_LABELS: Record<SnippetLanguage, string> = {
  plaintext: 'Plain text',
  bash: 'Bash',
  c: 'C',
  cpp: 'C++',
  csharp: 'C#',
  css: 'CSS',
  dart: 'Dart',
  dockerfile: 'Dockerfile',
  go: 'Go',
  graphql: 'GraphQL',
  html: 'HTML',
  java: 'Java',
  javascript: 'JavaScript',
  json: 'JSON',
  jsx: 'JSX',
  kotlin: 'Kotlin',
  markdown: 'Markdown',
  php: 'PHP',
  python: 'Python',
  ruby: 'Ruby',
  rust: 'Rust',
  scss: 'SCSS',
  sql: 'SQL',
  swift: 'Swift',
  tsx: 'TSX',
  typescript: 'TypeScript',
  xml: 'XML',
  yaml: 'YAML'
};

export const SNIPPET_LANGUAGE_OPTIONS = (
  Object.entries(SNIPPET_LANGUAGE_LABELS) as [SnippetLanguage, string][]
).map(([value, label]) => ({ value, label }));

/** Short names people write on markdown fences, mapped to a listed language. */
const ALIASES = new Map<string, SnippetLanguage>(
  Object.entries({
    text: 'plaintext',
    txt: 'plaintext',
    plain: 'plaintext',
    sh: 'bash',
    shell: 'bash',
    zsh: 'bash',
    console: 'bash',
    'c++': 'cpp',
    'c#': 'csharp',
    cs: 'csharp',
    docker: 'dockerfile',
    golang: 'go',
    gql: 'graphql',
    htm: 'html',
    js: 'javascript',
    mjs: 'javascript',
    cjs: 'javascript',
    kt: 'kotlin',
    md: 'markdown',
    py: 'python',
    rb: 'ruby',
    rs: 'rust',
    ts: 'typescript',
    mts: 'typescript',
    yml: 'yaml',
    svg: 'xml'
  } satisfies Record<string, SnippetLanguage>)
);

const isSnippetLanguage = (value: string): value is SnippetLanguage =>
  Object.prototype.hasOwnProperty.call(SNIPPET_LANGUAGE_LABELS, value);

/**
 * Maps a language name (a saved language, or a fence label such as "ts")
 * to one of the listed languages. Unknown names return null.
 */
export const toSnippetLanguage = (name: string | null | undefined): SnippetLanguage | null => {
  const key = name?.trim().toLowerCase();
  if (!key) return null;
  if (isSnippetLanguage(key)) return key;
  return ALIASES.get(key) ?? null;
};

/** The label shown for a language, or the raw name when it isn't listed. */
export const snippetLanguageLabel = (name: string | null | undefined): string | null => {
  const language = toSnippetLanguage(name);
  return language ? SNIPPET_LANGUAGE_LABELS[language] : (name ?? null);
};
