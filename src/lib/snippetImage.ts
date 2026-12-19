import type {
  SnippetImageBackground,
  SnippetImageInput,
  SnippetImageOptions,
  SnippetImagePadding,
  SnippetImagePalette,
  SnippetImageToken
} from './snippetImage.types';

export const DEFAULT_SNIPPET_IMAGE_OPTIONS: SnippetImageOptions = {
  theme: 'dark',
  background: 'teal',
  padding: 'md',
  lineNumbers: true,
  windowControls: true
};

/**
 * Backdrops for exported images. These are artwork for a PNG, not UI colors,
 * so they live here rather than in index.css; they reuse the brand hues
 * (teal primary, marker yellow, the snippet and project hues).
 */
export const SNIPPET_IMAGE_BACKGROUNDS: Record<
  SnippetImageBackground,
  { label: string; stops: string[] }
> = {
  teal: { label: 'Teal', stops: ['#0b6e62', '#45c2ae'] },
  marker: { label: 'Marker', stops: ['#f6d84a', '#e8964a'] },
  dusk: { label: 'Dusk', stops: ['#a63a78', '#2e62c9'] },
  slate: { label: 'Slate', stops: ['#1c2326', '#3a4549'] },
  none: { label: 'None', stops: [] }
};

const PADDING: Record<SnippetImagePadding, number> = { sm: 32, md: 64, lg: 96 };

/** Exports stay readable on social feeds; longer snippets are cut with a note. */
export const SNIPPET_IMAGE_MAX_LINES = 80;
const MAX_LINE_CHARS = 160;

const FONT_SIZE = 14;
const LINE_HEIGHT = 22;
const BAR_HEIGHT = 44;
const CODE_PAD_X = 20;
const CODE_PAD_Y = 18;
const MIN_WINDOW_WIDTH = 420;
const RADIUS = 12;
const TRAFFIC_LIGHTS = ['#ff5f57', '#febc2e', '#28c840'];

const ITALIC = 1;
const BOLD = 2;
const UNDERLINE = 4;

/** Names of the CSS variables a palette needs, for reading them off the page. */
export const SNIPPET_IMAGE_SYNTAX_VARS = [
  '--syntax-foreground',
  '--syntax-token-keyword',
  '--syntax-token-string',
  '--syntax-token-string-expression',
  '--syntax-token-constant',
  '--syntax-token-function',
  '--syntax-token-parameter',
  '--syntax-token-comment',
  '--syntax-token-punctuation',
  '--syntax-token-link'
] as const;

/**
 * Turns a token color into one a canvas can paint. Shiki's CSS-variable theme
 * returns `var(--syntax-token-…)`, which canvas does not understand.
 */
export const resolveTokenColor = (
  color: string | undefined,
  palette: SnippetImagePalette
): string => {
  if (!color) return palette.foreground;
  const match = color.match(/^var\((--[\w-]+)(?:\s*,\s*([^)]+))?\)$/);
  if (!match) return color;
  return palette.vars[match[1]] || match[2]?.trim() || palette.foreground;
};

/** A safe file name for the exported PNG, such as `use-debounce-ts.png`. */
export const snippetImageFileName = (title: string): string => {
  const slug = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, ' ')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .slice(0, 60)
    .replace(/-+$/, '');
  return `${slug || 'snippet'}.png`;
};

/** Tabs become two spaces and very long lines are cut, so the image keeps a sane width. */
const tidy = (text: string) => text.replace(/\t/g, '  ');

const clipTokens = (tokens: SnippetImageToken[]): SnippetImageToken[] => {
  const out: SnippetImageToken[] = [];
  let used = 0;
  for (const token of tokens) {
    const content = tidy(token.content);
    if (used + content.length > MAX_LINE_CHARS) {
      out.push({ ...token, content: content.slice(0, MAX_LINE_CHARS - used) + '…' });
      return out;
    }
    out.push({ ...token, content });
    used += content.length;
  }
  return out;
};

const roundedRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

/**
 * Draws a snippet as a framed code window on a backdrop, like Carbon or
 * ray.so, and sizes the canvas to fit. Text is drawn natively (not via an
 * HTML snapshot), so the preview and the downloaded PNG are the same pixels.
 */
export const drawSnippetImage = (canvas: HTMLCanvasElement, input: SnippetImageInput): void => {
  const { options, palette, fonts } = input;
  const scale = input.scale ?? 2;
  const monoFont = (style = 0) =>
    `${style & ITALIC ? 'italic ' : ''}${style & BOLD ? '600' : '400'} ${FONT_SIZE}px ${fonts.mono}`;

  const allLines = input.lines.length ? input.lines : [''];
  const shownCount = Math.min(allLines.length, SNIPPET_IMAGE_MAX_LINES);
  const cutCount = allLines.length - shownCount;
  const rows: SnippetImageToken[][] = allLines
    .slice(0, shownCount)
    .map((line, i) =>
      clipTokens(input.tokens?.[i]?.length ? input.tokens[i] : [{ content: line || '' }])
    );

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Measure first: code width decides the window width.
  ctx.font = monoFont();
  const charWidth = ctx.measureText('M').width;
  const longest = rows.reduce(
    (max, row) =>
      Math.max(
        max,
        row.reduce((n, t) => n + t.content.length, 0)
      ),
    0
  );
  const gutter = options.lineNumbers ? String(shownCount).length * charWidth + 20 : 0;
  const footer = cutCount > 0 ? LINE_HEIGHT : 0;
  const windowWidth = Math.ceil(
    Math.max(MIN_WINDOW_WIDTH, CODE_PAD_X * 2 + gutter + longest * charWidth)
  );
  const windowHeight = Math.ceil(BAR_HEIGHT + CODE_PAD_Y * 2 + rows.length * LINE_HEIGHT + footer);
  const pad = PADDING[options.padding];
  const width = windowWidth + pad * 2;
  const height = windowHeight + pad * 2;

  canvas.width = Math.round(width * scale);
  // Show at its natural size; CSS max-width can still shrink it to fit.
  canvas.style.width = `${width}px`;
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, width, height);

  // Backdrop
  const stops = SNIPPET_IMAGE_BACKGROUNDS[options.background].stops;
  if (stops.length) {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    stops.forEach((stop, i) => gradient.addColorStop(i / Math.max(1, stops.length - 1), stop));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  // Window with a soft shadow (skipped on a transparent backdrop, where it looks muddy)
  ctx.save();
  if (stops.length) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 48;
    ctx.shadowOffsetY = 18;
  }
  roundedRect(ctx, pad, pad, windowWidth, windowHeight, RADIUS);
  ctx.fillStyle = palette.codeBackground;
  ctx.fill();
  ctx.restore();
  roundedRect(ctx, pad + 0.5, pad + 0.5, windowWidth - 1, windowHeight - 1, RADIUS);
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Title bar
  ctx.beginPath();
  ctx.moveTo(pad, pad + BAR_HEIGHT + 0.5);
  ctx.lineTo(pad + windowWidth, pad + BAR_HEIGHT + 0.5);
  ctx.stroke();
  const barMid = pad + BAR_HEIGHT / 2;
  if (options.windowControls) {
    TRAFFIC_LIGHTS.forEach((color, i) => {
      ctx.beginPath();
      ctx.arc(pad + 20 + i * 18, barMid, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });
  }
  ctx.font = `500 13px ${fonts.sans}`;
  ctx.fillStyle = palette.muted;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const maxTitle = windowWidth - 140;
  let title = input.title;
  while (title.length > 1 && ctx.measureText(title).width > maxTitle) title = title.slice(0, -2);
  if (title !== input.title) title = title.trimEnd() + '…';
  ctx.fillText(title, pad + windowWidth / 2, barMid);

  // Code. The app turns ligatures off in code (so `===` stays three characters);
  // canvas has no ligature switch, but 'optimizeSpeed' text rendering skips them.
  if ('textRendering' in ctx) ctx.textRendering = 'optimizeSpeed';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const codeLeft = pad + CODE_PAD_X;
  const codeTop = pad + BAR_HEIGHT + CODE_PAD_Y;
  rows.forEach((row, i) => {
    const y = codeTop + i * LINE_HEIGHT + LINE_HEIGHT / 2;
    if (options.lineNumbers) {
      ctx.font = monoFont();
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = palette.muted;
      ctx.textAlign = 'right';
      ctx.fillText(String(i + 1), codeLeft + gutter - 20, y);
      ctx.textAlign = 'left';
      ctx.globalAlpha = 1;
    }
    let x = codeLeft + gutter;
    for (const token of row) {
      if (!token.content) continue;
      ctx.font = monoFont(token.fontStyle);
      ctx.fillStyle = resolveTokenColor(token.color, palette);
      ctx.fillText(token.content, x, y);
      const w = ctx.measureText(token.content).width;
      if (token.fontStyle && token.fontStyle & UNDERLINE) ctx.fillRect(x, y + 8, w, 1);
      x += w;
    }
  });

  if (cutCount > 0) {
    ctx.font = `400 12px ${fonts.sans}`;
    ctx.fillStyle = palette.muted;
    ctx.fillText(
      `${cutCount} more ${cutCount === 1 ? 'line' : 'lines'}`,
      codeLeft + gutter,
      codeTop + rows.length * LINE_HEIGHT + LINE_HEIGHT / 2
    );
  }
};

/**
 * Reads one theme's code colors off the page. A hidden element with the
 * theme's class picks up the same CSS variables the app uses, so exported
 * images match the code blocks on screen in either mode.
 */
export const readSnippetImagePalette = (
  theme: SnippetImageInput['options']['theme']
): SnippetImagePalette => {
  const probe = document.createElement('div');
  probe.className = theme;
  probe.style.display = 'none';
  document.body.appendChild(probe);
  const style = getComputedStyle(probe);
  const read = (name: string) => style.getPropertyValue(name).trim();
  const vars: Record<string, string> = {};
  for (const name of SNIPPET_IMAGE_SYNTAX_VARS) vars[name] = read(name);
  const palette: SnippetImagePalette = {
    codeBackground: read('--code-bg') || (theme === 'dark' ? '#101517' : '#f3f4f1'),
    foreground: read('--code-foreground') || (theme === 'dark' ? '#d9dfdc' : '#22272b'),
    muted: read('--muted-foreground') || '#7f8b87',
    border: read('--border') || 'rgba(127, 127, 127, 0.25)',
    vars
  };
  probe.remove();
  return palette;
};

/** Font stacks for the image; the page's own web fonts once they have loaded. */
export const SNIPPET_IMAGE_FONTS = {
  mono: "'JetBrains Mono Variable', ui-monospace, Menlo, monospace",
  sans: "'Instrument Sans Variable', ui-sans-serif, system-ui, sans-serif"
};
