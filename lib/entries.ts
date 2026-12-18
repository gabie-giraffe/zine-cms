import { getCollection, type CollectionEntry } from 'astro:content';
import site from '@zine/site/zine.config.mjs';
import type { SiteConfig } from './types';
import { wallNow, zonedToUtc } from './clock';

export type Entry = CollectionEntry<'entries'>;

// Publish dates are "wall-clock times": the time as written, in the zine's time zone, never converted.
// See docs/frontmatter.md#wall-clock-time.

export interface IndexRecord {
  slug: string;
  title: string;
  publishedOn: string; // YYYY-MM-DDTHH:MM:SS, wall-clock time in the zine's time zone
  tags: string[];
  summary: string;
  text: string; // lower-cased plain text used for keyword search
}

/** The zine's time zone (`timeZone` in src/zine.config.mjs), else UTC. Publish dates and event times are in it. */
export function zineTimeZone() {
  return (site as SiteConfig).timeZone ?? 'UTC';
}

/** The exact moment a wall-clock date (as stored by the sync, marked UTC) happens in `timeZone`. */
export function momentOf(wall: Date, timeZone = zineTimeZone()) {
  const iso = wall.toISOString();
  return zonedToUtc(iso.slice(0, 10), iso.slice(11, 16), timeZone);
}

/** An entry's publish date as wall-clock text, "YYYY-MM-DDTHH:MM:SS". */
export function publishedOnText(e: Entry) {
  return e.data.publishedOn.toISOString().slice(0, 19);
}

/** Has the entry's publish date arrived (as of `now`, default: this moment in the zine's time zone)? */
export function isLive(e: Entry, now = wallNow(zineTimeZone())) {
  return publishedOnText(e) <= now;
}

/**
 * Every entry, including scheduled and unlisted ones, newest first.
 * Use for pages that must exist for every post: entry pages. To list entries, use getListedEntries().
 * Drafts are included only in `astro dev`.
 */
export async function getAllEntries(): Promise<Entry[]> {
  const all = await getCollection('entries', (e: Entry) => import.meta.env.DEV || !e.data.draft);
  return all.sort((a: Entry, b: Entry) => b.data.publishedOn.getTime() - a.data.publishedOn.getTime());
}

/** Is the entry `unlisted: true`? It gets its page, but is listed nowhere. */
export function isUnlisted(e: Entry) {
  return e.data.unlisted;
}

/**
 * Every entry except unlisted ones, scheduled ones included, newest first.
 * Use for anything that lists entries: the index, the timeline's data, the calendar.
 */
export async function getListedEntries(): Promise<Entry[]> {
  return (await getAllEntries()).filter((e) => !isUnlisted(e));
}

/** Live, listed entries (publish date reached when the site is built), newest first: the timeline, RSS, related entries. */
export async function getEntries(): Promise<Entry[]> {
  const now = wallNow(zineTimeZone());
  return (await getListedEntries()).filter((e) => isLive(e, now));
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
    publishedOn: publishedOnText(e),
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
      dist: Math.abs(e.data.publishedOn.getTime() - entry.data.publishedOn.getTime()),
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
