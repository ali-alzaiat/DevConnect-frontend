import type { ActivityResponseDto, PinKind } from '@/api/model';

/** One square of the activity heatmap */
export type HeatmapCell = {
  /** YYYY-MM-DD (UTC) */
  date: string;
  count: number;
  /** 0 = nothing, 1–4 = darker as the count grows */
  level: 0 | 1 | 2 | 3 | 4;
  articles: number;
  snippets: number;
  tasks: number;
  /** Days after `to` that fill out the last week; drawn empty */
  future: boolean;
};

const DAY_MS = 24 * 60 * 60 * 1000;

const parseDay = (day: string) => new Date(`${day}T00:00:00Z`);
const formatDay = (date: Date) => date.toISOString().slice(0, 10);

/**
 * Shade for a day: quarters of the busiest day, so one person's quiet year
 * still shows contrast. Any activity is at least level 1.
 */
export function heatLevel(count: number, max: number): HeatmapCell['level'] {
  if (count <= 0 || max <= 0) return 0;
  return Math.min(4, Math.max(1, Math.ceil((count / max) * 4))) as HeatmapCell['level'];
}

/**
 * Lays the activity out as weeks (columns) of seven days (rows, Sunday
 * first), like a calendar. The first column starts on the Sunday on or before
 * `from`, and days before `from` are left out of it.
 */
export function buildHeatmap(activity: ActivityResponseDto): HeatmapCell[][] {
  const byDay = new Map(activity.days.map((day) => [day.date, day]));
  const max = Math.max(0, ...activity.days.map((d) => d.articles + d.snippets + d.tasks));
  const from = parseDay(activity.from);
  const to = parseDay(activity.to);
  const start = new Date(from.getTime() - from.getUTCDay() * DAY_MS);

  const weeks: HeatmapCell[][] = [];
  for (let cursor = start; cursor <= to; ) {
    const week: HeatmapCell[] = [];
    for (let i = 0; i < 7; i++) {
      const date = formatDay(cursor);
      if (cursor >= from) {
        const day = byDay.get(date);
        const articles = day?.articles ?? 0;
        const snippets = day?.snippets ?? 0;
        const tasks = day?.tasks ?? 0;
        const count = articles + snippets + tasks;
        week.push({
          date,
          count,
          level: heatLevel(count, max),
          articles,
          snippets,
          tasks,
          future: cursor > to
        });
      }
      cursor = new Date(cursor.getTime() + DAY_MS);
    }
    weeks.push(week);
  }
  return weeks;
}

/** "3 articles, 1 task" for a heatmap tooltip */
export function describeDay(cell: Pick<HeatmapCell, 'articles' | 'snippets' | 'tasks'>): string {
  const parts = [
    [cell.articles, 'article'],
    [cell.snippets, 'snippet'],
    [cell.tasks, 'task finished', 'tasks finished']
  ] as const;
  const text = parts
    .filter(([count]) => count > 0)
    .map(([count, one, many]) => `${count} ${count === 1 ? one : (many ?? `${one}s`)}`);
  return text.length ? text.join(', ') : 'No activity';
}

/**
 * Uploaded pictures come back as a path on the API ("/v1/user/7/avatar?v=…");
 * pictures from elsewhere (such as GitHub) are full addresses.
 */
export function resolveAvatarUrl(
  url: string | null | undefined,
  apiBase: string = import.meta.env.VITE_BACKEND_URL ?? ''
): string | undefined {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  return `${apiBase.replace(/\/$/, '')}${url}`;
}

const PIN_ROUTES: Record<PinKind, string> = {
  ARTICLE: '/articles',
  SNIPPET: '/snippets',
  PROJECT: '/projects'
};

export function pinHref(kind: PinKind, id: number): string {
  return `${PIN_ROUTES[kind]}/${id}`;
}

/** A link without its scheme and trailing slash, for display: "github.com/ada" */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
}

/** Splits typed skills on commas, trims them and drops case-insensitive repeats */
export function mergeSkills(current: string[], typed: string, max = 20): string[] {
  const result = [...current];
  const seen = new Set(current.map((s) => s.toLowerCase()));
  for (const raw of typed.split(',')) {
    const skill = raw.trim().replace(/\s+/g, ' ').slice(0, 30);
    if (!skill || seen.has(skill.toLowerCase()) || result.length >= max) continue;
    seen.add(skill.toLowerCase());
    result.push(skill);
  }
  return result;
}
