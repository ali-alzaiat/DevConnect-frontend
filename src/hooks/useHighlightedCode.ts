import { useEffect, useState } from 'react';
import type { ThemedToken } from 'shiki';
import type { SnippetLanguage } from '@/api/model';

type Result = { key: string; lines: ThemedToken[][] | null };

/**
 * Colors code for its language in the background. Until the grammar has
 * loaded (or for plain text, or if loading fails) it returns null and the
 * caller shows the code uncolored, so nothing jumps or blocks.
 *
 * The highlighter is imported on first use, keeping Shiki out of the main
 * bundle for pages that never show code.
 */
export const useHighlightedCode = (
  code: string,
  language: SnippetLanguage | null
): ThemedToken[][] | null => {
  const key = `${language ?? ''}\u0000${code}`;
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!language || language === 'plaintext') return;
    let cancelled = false;
    import('@/lib/highlighter')
      .then(({ highlightCode }) => highlightCode(code, language))
      .then((lines) => {
        if (!cancelled) setResult({ key, lines });
      })
      .catch(() => {
        // Leave the code uncolored if a grammar chunk fails to load.
      });
    return () => {
      cancelled = true;
    };
  }, [code, language, key]);

  return result?.key === key ? result.lines : null;
};
