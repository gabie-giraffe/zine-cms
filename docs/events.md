# Events and the calendar

Any post can be an event: give it an `event:` in its frontmatter. The entry then shows the date, time and place under its title. This works in every zine.

The **events calendar** is an optional module. Turn it on with `events` in `src/zine.config.mjs` and the zine gets:

- `/calendar/`: a month grid (one month at a time, with ← Today → buttons), an "Upcoming" list and a "Past events" list
- `/events.ics`: a feed visitors can subscribe to in Google Calendar, Apple Calendar, Outlook…
- an "All events →" link on every event entry

## Write an event

```yaml
---
title: January munch
summary: A casual meet and greet for newcomers.
event:
  start: 2027-01-14 18:30   # date, or date and time
  end: "21:00"               # optional: a time (same day), or a date and time
  where: Café downtown       # optional
---
```

| Field | Format | Notes |
|---|---|---|
| `start` | `2027-01-14` or `2027-01-14 18:30` (`T` instead of the space works too) | Required. Without a time, it's an all-day event |
| `end` | `"21:00"`, `2027-01-16` or `2027-01-16 12:00` | Optional. A later date makes a multi-day event, shown on each of its days |
| `where` | text | Optional. Falls back to `events.defaultWhere` |
| `timeZone` | IANA time zone, e.g. `America/Montreal` | Optional, for an event held in another time zone. Its times are then read in that zone instead of the zine's, and visitors see "… in Montreal" alongside their own time |

Shorthand for a date only: `event: 2027-01-14`.

- Quote a time-only `end` (`"21:00"`) so YAML keeps it as text.
- Times are [wall-clock times](frontmatter.md#wall-clock-time) in the zine's time zone (`timeZone` in `src/zine.config.mjs`), unless the event sets its own `timeZone`. Visitors see them in their own time zone, with the event's own time alongside when it differs (see [what visitors see](frontmatter.md#what-visitors-see)). All-day events keep their dates.
- The post's own date (`published-on`) is when you announce the event, so it keeps its place in the timeline. The calendar uses `event.start`. A post scheduled for later still shows on the calendar (and in `/events.ics`) right away; it joins the timeline on its `published-on` date.
- If the sync can't read an `event:`, it warns and publishes the post without it.
- Drafts (`draft: true`) appear on the calendar in `npm run dev` only, like everywhere else.
- Unlisted posts (`unlisted: true`) never appear on the calendar or in `/events.ics`.

## Turn on the calendar

```js
// src/zine.config.mjs
export default {
  // …
  nav: [
    { label: 'Timeline', href: '/' },
    { label: 'Events', href: '/calendar/' },
  ],
  timeZone: 'America/Vancouver', // the zine's time zone, also used for event times
  events: {},
};
```

| Option | Default | What it does |
|---|---|---|
| `path` | `'/calendar/'` | Address of the calendar page |
| `title` | `'Events'` | Page heading and browser title |
| `intro` | none | A line of plain text under the heading |
| `defaultWhere` | none | Place shown for events without `where:` |
| `ics` | `true` | `false` turns off `/events.ics` |
| `weekStart` | `0` | First day of the week in the grid: `0` Sunday, `1` Monday |

Add the calendar to `nav` yourself, so you choose its label and position.

## How "upcoming" works

The site is static, so the build computes upcoming and past events as of the build date. In the browser, a small script redoes it with the visitor's today, so a past event moves to "Past events" without a rebuild. Without JavaScript, every month is shown one after another.

A multi-day event stays upcoming until its last day.

## Styling

The calendar uses the `--shell-*` variables, so it fits any theme. Its classes are listed in [Themes](themes.md#the-events-calendar). Calendar events and list items carry the entry's layout as `data-layout`, so a theme can colour them by layout:

```css
.cal-event[data-layout='winter'] { --ev: #6ff0b6; }
```

## Use it in your own pages

```astro
---
import EventCalendar from 'zine-cms/components/EventCalendar.astro';
import { getEvents } from 'zine-cms/lib/events';
import { zineTimeZone } from 'zine-cms/lib/entries';
import site from '../zine.config.mjs';
const events = await getEvents(site.events);
---
<EventCalendar events={events} lang={site.lang} timeZone={zineTimeZone()} />
```

`zine-cms/lib/events` also exports `toEvent`, `isPast`, `todayIn`, `when`, `timeRange`, `formatDay`, `formatTime`, `dayParts`, `zoneNote` and `zonedToUtc`. To show one event's time in your own pages, use the `EventLocalTime` component (`<EventLocalTime ev={event} lang={site.lang} />`): visitors then get it in their own time zone.

To replace the calendar page entirely, add your own `src/pages/calendar.astro` (or the file for your `events.path`).
