// /events.ics: every event as an iCalendar feed, for subscribing in a calendar app.
// Timed events are written in UTC (converted from the zine's or the event's own time zone); untimed ones as all-day events.
import type { APIRoute } from 'astro';
import site from '@zine/site/zine.config.mjs';
import { getEvents, zonedToUtc } from '../lib/events';
import { zineTimeZone } from '../lib/entries';

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
const ymd = (d: string) => d.replace(/-/g, '');
const nextDay = (d: string) => {
  const x = new Date(`${d}T00:00:00Z`);
  x.setUTCDate(x.getUTCDate() + 1);
  return x.toISOString().slice(0, 10);
};

// Lines longer than 75 octets are folded (RFC 5545 §3.1), without splitting a character.
function fold(line: string) {
  const out: string[] = [];
  let cur = '';
  for (const ch of line) {
    if (Buffer.byteLength(cur + ch) > (out.length ? 74 : 75)) {
      out.push(cur);
      cur = '';
    }
    cur += ch;
  }
  out.push(cur);
  return out.join('\r\n ');
}

export const GET: APIRoute = async () => {
  const cfg = site.events ?? {};
  const tz = zineTimeZone();
  const host = new URL(site.url).host;
  const now = stamp(new Date());
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${host}//zine-cms events//EN`, 'CALSCALE:GREGORIAN', `X-WR-CALNAME:${esc(site.name)}`, `X-WR-TIMEZONE:${tz}`];

  for (const e of await getEvents(cfg)) {
    const url = new URL(`/entry/${e.slug}/`, site.url).href;
    lines.push('BEGIN:VEVENT', `UID:${e.slug}@${host}`, `DTSTAMP:${now}`);
    if (e.start) {
      const start = zonedToUtc(e.day, e.start, e.timeZone);
      lines.push(`DTSTART:${stamp(start)}`);
      if (e.end) lines.push(`DTEND:${stamp(zonedToUtc(e.endDay ?? e.day, e.end, e.timeZone))}`);
    } else {
      lines.push(`DTSTART;VALUE=DATE:${ymd(e.day)}`, `DTEND;VALUE=DATE:${ymd(nextDay(e.endDay ?? e.day))}`);
    }
    lines.push(`SUMMARY:${esc(e.title)}`);
    if (e.where) lines.push(`LOCATION:${esc(e.where)}`);
    lines.push(`DESCRIPTION:${esc(`${e.summary}\n\n${url}`)}`, `URL:${url}`, 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');

  return new Response(lines.map(fold).join('\r\n') + '\r\n', {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
};
