import type { ProfileResponseDto } from '@/api/model';
import { displayUrl } from './profileUtils';
import { getInitials } from './utils';

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

/** Colors read from the app's design tokens, so the card follows the theme */
export type CardColors = {
  background: string;
  foreground: string;
  muted: string;
  primary: string;
  primaryForeground: string;
  border: string;
  chip: string;
};

export function readCardColors(root: HTMLElement = document.documentElement): CardColors {
  const style = getComputedStyle(root);
  const token = (name: string, fallback: string) =>
    style.getPropertyValue(`--${name}`).trim() || fallback;
  return {
    background: token('card', '#ffffff'),
    foreground: token('foreground', '#171a1c'),
    muted: token('muted-foreground', '#5b636a'),
    primary: token('primary', '#0b6e62'),
    primaryForeground: token('primary-foreground', '#f2faf8'),
    border: token('border', '#dde1db'),
    chip: token('muted', '#eff1ed')
  };
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('avatar'));
    img.src = src;
  });

/** Cuts text to fit a width, adding an ellipsis */
function fit(ctx: CanvasRenderingContext2D, text: string, width: number): string {
  if (ctx.measureText(text).width <= width) return text;
  let cut = text;
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > width) cut = cut.slice(0, -1);
  return `${cut.trimEnd()}…`;
}

/** Wraps text into at most `maxLines` lines of the given width */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, maxLines: number) {
  const lines: string[] = [];
  let line = '';
  const words = text.split(/\s+/).filter(Boolean);
  for (let i = 0; i < words.length; i++) {
    const next = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(next).width <= width) {
      line = next;
      continue;
    }
    if (line) lines.push(line);
    line = words[i];
    if (lines.length === maxLines - 1) {
      line = fit(ctx, words.slice(i).join(' '), width);
      break;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}

const FONT = '"Instrument Sans Variable", "Instrument Sans", system-ui, sans-serif';

/**
 * Draws a 1200×630 profile card (the size social sites use for link
 * previews): picture, name, bio, location, skills and join date.
 */
export async function drawProfileCard(
  canvas: HTMLCanvasElement,
  profile: ProfileResponseDto,
  options: { avatarSrc?: string; colors: CardColors; siteLabel: string }
): Promise<void> {
  const { colors } = options;
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  await document.fonts?.ready;

  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  ctx.fillStyle = colors.primary;
  ctx.fillRect(0, 0, 16, CARD_HEIGHT);

  // Picture, or initials on the brand color
  const pad = 96;
  const size = 168;
  const top = 96;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(pad, top, size, size, 28);
  ctx.clip();
  let drewPicture = false;
  if (options.avatarSrc) {
    try {
      ctx.drawImage(await loadImage(options.avatarSrc), pad, top, size, size);
      drewPicture = true;
    } catch {
      // fall back to initials below
    }
  }
  if (!drewPicture) {
    ctx.fillStyle = colors.primary;
    ctx.fillRect(pad, top, size, size);
    ctx.fillStyle = colors.primaryForeground;
    ctx.font = `600 64px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getInitials(profile.name), pad + size / 2, top + size / 2 + 4);
  }
  ctx.restore();

  const textX = pad + size + 48;
  const textWidth = CARD_WIDTH - textX - pad;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = colors.foreground;
  ctx.font = `600 64px ${FONT}`;
  ctx.fillText(fit(ctx, profile.name, textWidth), textX, top + 72);

  const details = [profile.location, profile.githubUrl && displayUrl(profile.githubUrl)]
    .filter(Boolean)
    .join('  ·  ');
  if (details) {
    ctx.fillStyle = colors.muted;
    ctx.font = `500 28px ${FONT}`;
    ctx.fillText(fit(ctx, details, textWidth), textX, top + 124);
  }

  let y = top + size + 72;
  if (profile.bio) {
    ctx.fillStyle = colors.foreground;
    ctx.font = `400 34px ${FONT}`;
    for (const line of wrap(ctx, profile.bio, CARD_WIDTH - pad * 2, 2)) {
      ctx.fillText(line, pad, y);
      y += 48;
    }
    y += 12;
  }

  // Skills as chips on one row
  ctx.font = `500 26px ${FONT}`;
  let x = pad;
  for (const skill of profile.skills) {
    const w = ctx.measureText(skill).width + 36;
    if (x + w > CARD_WIDTH - pad) break;
    ctx.fillStyle = colors.chip;
    ctx.beginPath();
    ctx.roundRect(x, y - 8, w, 48, 24);
    ctx.fill();
    ctx.fillStyle = colors.foreground;
    ctx.fillText(skill, x + 18, y + 25);
    x += w + 12;
  }

  // Footer: counts on the left, site on the right
  const footerY = CARD_HEIGHT - 72;
  ctx.strokeStyle = colors.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, footerY - 52);
  ctx.lineTo(CARD_WIDTH - pad, footerY - 52);
  ctx.stroke();
  // No work counts here: on your own profile they include private items,
  // and the card is made to be posted publicly.
  const joined = new Date(profile.createdAt).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric'
  });
  ctx.fillStyle = colors.muted;
  ctx.font = `500 26px ${FONT}`;
  ctx.fillText(`Joined ${joined}`, pad, footerY);
  ctx.fillStyle = colors.primary;
  ctx.font = `600 28px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText(fit(ctx, options.siteLabel, 520), CARD_WIDTH - pad, footerY);
}
