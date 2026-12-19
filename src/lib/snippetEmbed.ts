/**
 * Articles embed a snippet with a Liquid-style tag on its own line:
 * `{% snippet 123 %}`. The tag is plain Markdown text, so it saves without any
 * backend change and older readers simply show the tag as text.
 */
const EMBED_TAG = /^\{%\s*snippet\s+(\d+)\s*%\}$/i;

/** The tag that embeds the snippet with this id, ready to paste into an article. */
export const snippetEmbedTag = (id: number) => `{% snippet ${id} %}`;

/** Returns the snippet id when the text is exactly one embed tag, else null. */
export const parseSnippetEmbed = (text: string): number | null => {
  const match = text.trim().match(EMBED_TAG);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};
