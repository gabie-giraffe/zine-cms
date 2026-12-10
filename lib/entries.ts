import { getCollection, type CollectionEntry } from 'astro:content';

export type Entry = CollectionEntry<'entries'>;

export interface IndexRecord {
  slug: string;
  title: string;
  created: string; // YYYY-MM-DD
  tags: string[];
  summary: string;
  text: string; // lower-cased plain text used for keyword search
}

/** Published entries, newest first. Drafts show only in `astro dev`. */
export async function getEntries(): Promise<Entry[]> {
  const all = await getCollection('entries', (e: Entry) => import.meta.env.DEV || !e.data.draft);
  return all.sort((a: Entry, b: Entry) => b.data.created.getTime() - a.data.created.getTime());
}

export function isoDay(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function formatDate(d: Date, lang = 'en') {
  return d.toLocaleDateString(lang, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

function plain(md = '') {
  return md
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~\-|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function toIndex(entries: Entry[]): IndexRecord[] {
  return entries.map((e) => ({
    slug: e.id,
    title: e.data.title,
    created: isoDay(e.data.created),
    tags: e.data.tags,
    summary: e.data.summary ?? '',
    text: plain(e.body).toLowerCase().slice(0, 6000),
  }));
}

export function excerpt(e: Entry, n = 180) {
  if (e.data.summary) return e.data.summary;
  const t = plain(e.body);
  return t.length > n ? t.slice(0, n).replace(/\s\S*$/, '') + '…' : t;
}

/** Entries sharing the most tags with `entry`, then the nearest in time. */
export function related(entry: Entry, all: Entry[], n = 3): Entry[] {
  const mine = new Set(entry.data.tags);
  return all
    .filter((e) => e.id !== entry.id)
    .map((e) => ({
      e,
      score: e.data.tags.filter((t) => mine.has(t)).length,
      dist: Math.abs(e.data.created.getTime() - entry.data.created.getTime()),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.dist - b.dist)
    .slice(0, n)
    .map((x) => x.e);
}

export function allTags(entries: Entry[]) {
  const counts = new Map<string, number>();
  for (const e of entries) for (const t of e.data.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** Inline CSS variables for a post's or page's `theme:` overrides, or undefined when there are none. */
export function themeStyle(theme?: { background?: string; text?: string; accent?: string; font?: string }) {
  const vars = [
    theme?.background && `--e-bg:${theme.background}`,
    theme?.text && `--e-fg:${theme.text}`,
    theme?.accent && `--e-accent:${theme.accent}`,
    theme?.font && `--e-font:${theme.font}`,
  ].filter(Boolean);
  return vars.length ? vars.join(';') : undefined;
}
