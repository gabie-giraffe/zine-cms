# Frontmatter reference

Frontmatter is the YAML block at the top of a note:

```yaml
---
title: On differentiation
tags: [identity, reflection]
---
```

Only the fields below are used. Any other field (e.g. Obsidian's `related`, `ingested`, `aliases` lists of private notes) is dropped during the sync and never reaches the site.

## Posts (`content/Posts`)

| Field | Type | Default | What it does |
|---|---|---|---|
| `title` | text | file name without its leading timestamp | Title shown on the entry, in the index, RSS and link previews |
| `published-on` | date or date-time | timestamp in the file name, else the file's modification date | Date shown on the entry and position in the timeline. **A future date schedules the post:** it stays off the timeline, RSS and related lists until then (see [Scheduling posts](writing.md#scheduling-posts)). `2026-11-20` (midnight) or `2026-11-20T17:18`, in the zine's `timeZone` |
| `updated` | date | none | When you last changed the entry. Stored with the entry (`entry.data.updated`) for themes or custom pages to show; core doesn't display it |
| `tags` | list or comma-separated text | `[]` | Topics. Shown under the entry, link to the filtered timeline, power "Related" entries. `#` prefixes are removed, everything is lower-cased |
| `summary` | text | first ~180 characters of the body | Description for social link previews, RSS, related-entry cards and search |
| `layout` | text | the theme's `defaultLayout` | The entry's visual style. Must be one of the theme's `layouts`, or the build fails |
| `theme` | object | none | Per-entry overrides: `background`, `text`, `accent`, `font`. Only the keys the theme allows (its `overrides`); others fail the build |
| `thumbnail` | image | the zine's `defaultThumbnail` | Image for social link previews. It isn't shown on the page. `"[[photo.jpg]]"` or a path in `content/` |
| `hero` | image or object | none | A full-width picture at the top, optionally with the title on it. See [Hero and footer images](#hero-and-footer-images) |
| `footer-image` | image or object | none | A full-width picture at the bottom. See [Hero and footer images](#hero-and-footer-images) |
| `slug` | text | made from the title | Fixes the address: `slug: kiln-day` → `/entry/kiln-day/` |
| `draft` | true/false | `false` | `true` shows the entry in `npm run dev` only |
| `publish` | true/false | `true` | `false` keeps the note out of the site entirely |
| `noindex` | true/false | `false` | `true` asks search engines not to index the entry's page and leaves it out of `/sitemap.xml`. It still shows on the timeline, RSS, the index and related entries |
| `unlisted` | true/false | `false` | `true` hides the post everywhere: off the timeline, the index, RSS, related entries, the calendar and `/sitemap.xml`, and search engines are asked to skip it. Its page still exists, so a direct link or a `[[wikilink]]` reaches it |
| `aliases` | list | none | Extra names that `[[links]]` can use to point at this entry |
| `event` | object | none | Makes the post an event: `start`, optional `end` and `where`. See [Events and the calendar](events.md) |

Example:

```yaml
---
title: Glaze tests, round two
published-on: 2026-11-28T16:30
tags: [pottery, progress]
summary: Three cracked, two came out better than anything I've made.
layout: riso
theme:
  accent: "#ffb000"
thumbnail: "[[kiln photo.jpg]]"
hero:
  image: "[[kiln at dawn.jpg]]"
  overlay-title: true
  cutoff: 60vh
  fade: true
---
```

## Gallery items (`content/Gallery`)

| Field | Type | Default | What it does |
|---|---|---|---|
| `title` | text | file name without timestamp | Artwork title |
| `published-on` | date | timestamp in the file name, else file date | Order in the gallery (newest first) and date shown. Gallery items aren't scheduled: they show whatever the date |
| `image` | image | the first image embedded in the note | The artwork. `"[[pot-01.jpg]]"` or a path in `content/` |
| `alt` | text | the title | Image description for screen readers |
| `medium` | text | none | E.g. "Stoneware, celadon glaze" |
| `description` | text | none | Short text in the lightbox. The note's body is shown below it |
| `tags` | list | `[]` | Topics |
| `slug` | text | made from the title | Anchor in `/gallery/#slug` |
| `publish` | true/false | `true` | `false` hides the item |

## Pages (`content/Pages`)

| Field | Type | Default | What it does |
|---|---|---|---|
| `title` | text | file name without timestamp | Page heading and browser title |
| `description` | text | the zine's tagline | Description for search engines and link previews |
| `order` | number | `100` | Position in the footer links (lowest first) |
| `footer` | true/false | `true` | `false` keeps the page out of the footer (it's still reachable at its address) |
| `unlisted` | true/false | `false` | `true` keeps the page out of the footer and `/sitemap.xml`, and asks search engines to skip it. A direct link or a `[[wikilink]]` still reaches it |
| `layout` | text | none (the shell look) | Renders the page in one of the theme's layouts, like a post. Must be one of the theme's `layouts`, or the build fails. The header and footer take the page's look |
| `theme` | object | none | Per-page overrides: `background`, `text`, `accent`, `font`, limited to the theme's `overrides`. A page with `theme:` but no `layout:` uses the theme's default layout |
| `thumbnail` | image | the zine's `defaultThumbnail` | Image for social link previews. It isn't shown on the page. `"[[photo.jpg]]"` or a path in `content/` |
| `hero` | image or object | none | A full-width picture at the top, optionally with the title on it. See [Hero and footer images](#hero-and-footer-images) |
| `footer-image` | image or object | none | A full-width picture at the bottom. See [Hero and footer images](#hero-and-footer-images) |
| `slug` | text | file name without timestamp | Fixes the address: `about.md` → `/about/` |
| `publish` | true/false | `true` | `false` hides the page |

Example: an About page in the same style as your announcements:

```yaml
---
title: About
order: 10
layout: velvet
theme:
  accent: "#ffb000"
---
```

## Hero and footer images

`hero:` puts a full-width picture at the top of a post or page, and `footer-image:` one at the bottom. They're separate, so the top and bottom can use different pictures. Both work on the timeline, on a post's own page, and on pages with or without a `layout:`.

The short form is just the image:

```yaml
hero: "[[kiln at dawn.jpg]]"
footer-image: "[[shelf of pots.jpg]]"
```

The long form adds options:

```yaml
hero:
  image: "[[kiln at dawn.jpg]]"
  alt: The kiln's door open at sunrise
  overlay-title: true
  cutoff: 60vh
  focus: bottom
  fade: true
footer-image:
  image: "[[shelf of pots.jpg]]"
  cutoff: 21/9
  fade: 50%
```

| Option | Default | What it does |
|---|---|---|
| `image` | (required) | `"[[photo.jpg]]"` or a path in `content/` |
| `alt` | empty | Description for screen readers. Leave it out for a decorative picture |
| `overlay-title` | `false` | `hero` only. `true` puts the post's date and title (or the page's title) on the picture, over a soft shade of the background colour, instead of under it |
| `cutoff` | the whole picture | Where the picture is cut off. A length is the most of it shown: `60vh` (60% of the screen's height), `420px`, `30rem`. A ratio gives it a fixed shape: `21/9`, `3/1` |
| `focus` | `center` | Which part stays in view when it's cut off: `top`, `center`, `bottom`, `left`, `right`, or percentages like `"50% 30%"` |
| `fade` | `false` | `true` fades the picture into the post's background colour where it meets the text (the bottom of a hero, the top of a footer image). A length sets how far the fade reaches: `fade: 60%`, `fade: 8rem`. Default reach: 40% of the picture |

On a post's own page, the footer image runs down to the site footer: the Related entries sit above it, and "See this in the timeline" is a capsule on the picture. On a short post, the picture stays at the bottom of the screen with space above it.

The theme can change how these look for each layout, e.g. always cut heroes off at 70% of the screen in one layout (see [Themes](themes.md#hero-and-footer-images)). A post's own `cutoff`, `focus` and `fade` win over the theme's.

Unknown options, like a misspelt `cuttoff`, stop the build with a message naming the field.

## Dates and times

Dates can be written as `2026-11-20`, `2026-11-20T17:18` or `2026-11-20T17:18:46`. A date without a time means midnight at the start of that day.

### Wall-clock time

Every date and time you write (`published-on`, `updated`, an event's `start` and `end`, or a timestamp in a file name) is a **wall-clock time**: the time in the zine's time zone. "8:00 on December 12" is a wall-clock time. On its own it doesn't say *where*, so it isn't yet a single moment: 8:00 in Vancouver and 8:00 in Montreal happen three hours apart.

zine-cms keeps these times exactly as written in your notes, and uses the zine's time zone to know when they actually happen:

- **The time zone** is the zine's one `timeZone` in `src/zine.config.mjs`, for publish dates and events alike (UTC if it isn't set). An event held somewhere else can name its own in its frontmatter (`event.timeZone`). See [Configuration](configuration.md) and [Events](events.md).
- **Publish dates:** with `timeZone: 'America/Vancouver'`, `published-on: 2026-12-12T08:00` puts the post on the timeline at 8:00 in Vancouver. A reader in Montreal sees it appear at 11:00 their time.
- **The `/events.ics` feed** gives calendar apps the exact moments, so each subscriber sees events in their own time zone.

### What visitors see

Visitors see dates and times in **their own time zone**. The pages are built with the times as you wrote them, and a small script in the visitor's browser converts them:

- **Post dates** are converted, including date-only ones, which mean midnight in the zine's time zone. A post dated December 12 in Vancouver reads December 11 for a visitor in Hawaii.
- **Event times** show the visitor's time first, then the event's own time when the two differ:
  > Friday, January 15, 2027, 2:30 – 5:00 AM your time (Thu, Jan 14, 6:30 – 9:00 PM in Vancouver)

  A visitor whose clock reads the same as the zine's sees a single time.
- **The calendar** places timed events on the visitor's days, and "today", "upcoming" and "past" follow the visitor's clock.
- **All-day events** have no time to convert, so they keep their dates for everyone.
- **Without JavaScript,** visitors see the times as written, labelled with the zine's time zone: "6:30 PM – 9:00 PM (Vancouver time)".

In the code, wall-clock times are handled as text like `"2026-12-12T08:00:00"`, which sorts and compares correctly. Dates stored on entries (`entry.data.publishedOn`) are marked UTC only so that the shown date never shifts; read them with `toISOString()` or `formatDate()`, never with local-time methods like `getHours()`. In your own pages, show dates with the `LocalDate` component and event times with `EventLocalTime`, so visitors get them in their own time zone (see [Pages and routes](pages-and-routes.md)).

## Colours and fonts in `theme:`

Any CSS value works:

```yaml
theme:
  background: "#111"
  text: "rgb(240 230 220)"
  accent: hotpink
  font: "'Courier New', monospace"
```

Quote values that start with `#`, or YAML will treat them as comments.
