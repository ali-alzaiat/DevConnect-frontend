/** Light or dark code colors, taken from the app's own syntax tokens. */
export type SnippetImageTheme = 'light' | 'dark';

/** The backdrop around the code window. `none` exports a transparent PNG. */
export type SnippetImageBackground = 'teal' | 'marker' | 'dusk' | 'slate' | 'none';

/** Space between the code window and the image edge. */
export type SnippetImagePadding = 'sm' | 'md' | 'lg';

export type SnippetImageOptions = {
  theme: SnippetImageTheme;
  background: SnippetImageBackground;
  padding: SnippetImagePadding;
  lineNumbers: boolean;
  /** The three dots in the window's title bar. */
  windowControls: boolean;
};

/** One colored run of text, as Shiki returns it. */
export type SnippetImageToken = {
  content: string;
  /** A CSS color, often `var(--syntax-token-…)`. */
  color?: string;
  /** Shiki font style bit flags: 1 italic, 2 bold, 4 underline. */
  fontStyle?: number;
};

/** Concrete colors for one theme, read from the CSS variables. */
export type SnippetImagePalette = {
  codeBackground: string;
  foreground: string;
  muted: string;
  border: string;
  /** Values of `--syntax-*` variables by name, such as `--syntax-token-keyword`. */
  vars: Record<string, string>;
};

export type SnippetImageInput = {
  title: string;
  /** The code split into lines. */
  lines: string[];
  /** Colored tokens per line, or null to draw the code in one color. */
  tokens: SnippetImageToken[][] | null;
  palette: SnippetImagePalette;
  options: SnippetImageOptions;
  /** Pixel density of the result. 2 gives a sharp image on most screens. */
  scale?: number;
  /** Font families already loaded by the page. */
  fonts: { mono: string; sans: string };
};
