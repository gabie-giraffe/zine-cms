// Browser-side: show dates and times in the visitor's own time zone.
//
// The build writes every date and time as written, in the zine's time zone, and marks it with the exact
// moment (UTC). This rewrites them for the visitor:
//
//   <time datetime="…Z" data-local-date>                       post dates: the date in the visitor's zone
//   <time data-event-time data-start data-end data-tz>         event times: the visitor's time, plus the
//                                                              event's own time when they differ
//   <time data-cell-time data-start data-end>                  calendar cells: just the visitor's times
//
// Visitors whose time zone is the one a date or time was written in see it exactly as written: no
// conversion, so a browser with outdated time zone rules can't shift it. All-day events have no time to
// convert and are left alone. Without JavaScript, visitors see the times as written, labelled with the
// zine's time zone.
import { zoneLabel } from './clock';

const lang = () => document.documentElement.lang || 'en';

/** The visitor's time zone, e.g. "Europe/Paris". */
export function visitorTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

/** A start (and optional end) as text in `timeZone`, collapsing what the two share ("Jan 14, 6:30 – 9:00 PM"). */
function range(start: Date, end: Date | null, timeZone: string, opts: Intl.DateTimeFormatOptions) {
  const f = new Intl.DateTimeFormat(lang(), { ...opts, timeZone });
  return end && end.getTime() !== start.getTime() ? f.formatRange(start, end) : f.format(start);
}

const LONG: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' };
const SHORT: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' };
const TIME: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit' };

/** Rewrite every marked date and time under `root` for the visitor's time zone. Safe to call again. */
export function localize(root: ParentNode = document) {
  const here = visitorTimeZone();

  root.querySelectorAll<HTMLTimeElement>('time[data-local-date]').forEach((el) => {
    if (el.dataset.tz === here) return; // same zone: keep the date as written
    const d = new Date(el.dateTime);
    if (isNaN(+d)) return;
    el.textContent = d.toLocaleDateString(lang(), { year: 'numeric', month: 'long', day: 'numeric', timeZone: here });
  });

  root.querySelectorAll<HTMLTimeElement>('time[data-event-time]').forEach((el) => {
    const start = new Date(el.dataset.start ?? '');
    if (isNaN(+start)) return;
    const end = el.dataset.end ? new Date(el.dataset.end) : null;
    const theirs = el.dataset.tz || 'UTC';
    if (theirs === here) {
      el.textContent = el.dataset.written ?? el.textContent; // same zone: as written, without the zone label
      return;
    }
    const mine = range(start, end, here, LONG);
    // One time when the visitor's clock reads the same as the zine's (same zone, or same offset then).
    el.textContent =
      mine === range(start, end, theirs, LONG)
        ? mine
        : `${mine} your time (${range(start, end, theirs, SHORT)} in ${zoneLabel(theirs)})`;
  });

  root.querySelectorAll<HTMLTimeElement>('time[data-cell-time]').forEach((el) => {
    if (el.dataset.tz === here) return; // same zone: as written
    const start = new Date(el.dataset.start ?? '');
    if (isNaN(+start)) return;
    const end = el.dataset.end ? new Date(el.dataset.end) : null;
    // In a calendar cell, an end on a later day would need its date: show just the start then.
    const sameDay = end && dayIn(start, here) === dayIn(end, here);
    el.textContent = range(start, sameDay ? end : null, here, TIME);
  });
}

/** The visitor-local (or `timeZone`) day of a moment: "YYYY-MM-DD". */
export function dayIn(d: Date, timeZone = visitorTimeZone()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(d);
}
