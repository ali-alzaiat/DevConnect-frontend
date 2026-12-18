export type ParsedSnippetCode = {
  /** The code without a surrounding markdown fence. */
  code: string;
  /** The language named on the fence, if any (for example "ts"). */
  language: string | null;
};

const FENCE = /^\s*(```|~~~)[ \t]*([\w#+.-]*)[^\n]*\n([\s\S]*?)\n?[ \t]*\1\s*$/;

/**
 * Snippets can be saved as plain code or wrapped in a markdown code fence.
 * Returns the bare code and the fence's language so both render the same way.
 */
export const parseSnippetCode = (raw: string | null | undefined): ParsedSnippetCode => {
  const text = (raw ?? '').replace(/\r\n/g, '\n');
  const match = text.match(FENCE);
  if (!match) return { code: text.replace(/\n+$/, ''), language: null };
  return { code: match[3], language: match[2] || null };
};
