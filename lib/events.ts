// Events: posts with an `event:` in their frontmatter.
//
//   event:
//     start: 2027-01-14 18:30   # date, or date and time
//     end: 21:00                # optional: a time (same day) or a date-time
//     where: A café downtown    # optional
//
// Dates and times are wall-clock values in the zine's `events.timeZone`. They're never converted
// for display, so an event at 18:30 shows as 6:30 PM wherever the visitor is.
import { excerpt, getEntries, type Entry } from './entries';
import type { EventsConfig } from './types';

export interface ZineEvent {
  entry: Entry;
  slug: string;
  title: string;
  day: string; // YYYY-MM-DD
  start?: string; // HH:MM, if the event has a time
  endDay?: string; // YYYY-MM-DD, if it ends on a later day
  end?: string; // HH:MM
  where?: string;
  summary: string;
  layout: string;
}

type RawEvent = NonNullable<Entry['data']['event']>;

export function hasEvent(e: Entry) {
  return !!e.data.event;
}

export function toEvent(e: Entry, cfg: EventsConfig = {}): ZineEvent {
  const ev = e.data.event as RawEvent;
  const [day, start] = ev.start.split('T');
  const [endDay, end] = ev.end ? ev.end.split('T') : [];
  return {
    entry: e,
    slug: e.id,
    title: e.data.title,
    day,
    start,
    endDay: endDay && endDay !== day ? endDay : undefined,
    end,
    where: ev.where ?? cfg.defaultWhere,
    summary: excerpt(e, 160),
    layout: e.data.layout,
  };
}

/** Every published entry with an event, soonest first. */
export async function getEvents(cfg: EventsConfig = {}): Promise<ZineEvent[]> {
  return (await getEntries())
    .filter(hasEvent)
    .map((e) => toEvent(e, cfg))
    .sort((a, b) => (a.day + (a.start ?? '')).localeCompare(b.day + (b.start ?? '')));
}

/** Today (YYYY-MM-DD) in a time zone. */
export function todayIn(timeZone = 'UTC') {
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date());
}

/** Has the event finished, as of `today` (YYYY-MM-DD)? Multi-day events stay upcoming until their last day. */
export function isPast(ev: ZineEvent, today: string) {
  return (ev.endDay ?? ev.day) < today;
}

const utc = (day: string) => new Date(`${day}T00:00:00Z`);

export function formatTime(hm: string, lang = 'en') {
  return new Date(`2000-01-01T${hm}:00Z`).toLocaleTimeString(lang, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
}

export function formatDay(day: string, lang = 'en', style: 'long' | 'short' = 'long') {
  return utc(day).toLocaleDateString(lang, {
    weekday: style,
    month: style,
    day: 'numeric',
    ...(style === 'long' ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  });
}

/** "7:00 PM – 10:00 PM", or "" for an all-day event. */
export function timeRange(ev: ZineEvent, lang = 'en') {
  if (!ev.start) return '';
  return ev.end && !ev.endDay ? `${formatTime(ev.start, lang)} – ${formatTime(ev.end, lang)}` : formatTime(ev.start, lang);
}

/** "Saturday, December 19, 2026 · 7:00 PM – 10:00 PM", with the end date for multi-day events. */
export function when(ev: ZineEvent, lang = 'en') {
  const first = [formatDay(ev.day, lang), ev.start && formatTime(ev.start, lang)].filter(Boolean).join(' · ');
  if (ev.endDay) return `${first} – ${[formatDay(ev.endDay, lang), ev.end && formatTime(ev.end, lang)].filter(Boolean).join(' · ')}`;
  return ev.end ? `${first} – ${formatTime(ev.end, lang)}` : first;
}

/** Day parts for date badges: { num: 14, mon: "Jan", dow: "Thu" }. */
export function dayParts(day: string, lang = 'en') {
  const d = utc(day);
  return {
    num: d.getUTCDate(),
    mon: d.toLocaleDateString(lang, { month: 'short', timeZone: 'UTC' }),
    dow: d.toLocaleDateString(lang, { weekday: 'short', timeZone: 'UTC' }),
  };
}

/** Wall-clock time in `timeZone` → UTC Date (for .ics). */
export function zonedToUtc(day: string, hm: string, timeZone = 'UTC') {
  const [y, mo, d] = day.split('-').map(Number);
  const [h, mi] = hm.split(':').map(Number);
  const wall = Date.UTC(y, mo - 1, d, h, mi);
  const offsetAt = (t: number) => {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
        .formatToParts(new Date(t))
        .map((x) => [x.type, x.value]),
    );
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - t;
  };
  let t = wall - offsetAt(wall);
  t = wall - offsetAt(t); // second pass settles DST edges
  return new Date(t);
}
