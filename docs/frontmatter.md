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
| `created` | date or date-time | timestamp in the file name, else the file's modification date | Position in the timeline, date shown on the entry. `2026-11-20` or `2026-11-20T17:18:00` |
| `updated` | date | none | When you last changed the entry. Stored with the entry (`entry.data.updated`) for themes or custom pages to show; core doesn't display it |
| `tags` | list or comma-separated text | `[]` | Topics. Shown under the entry, link to the filtered timeline, power "Related" entries. `#` prefixes are removed, everything is lower-cased |
| `summary` | text | first ~180 characters of the body | Description for social link previews, RSS, related-entry cards and search |
| `layout` | text | the theme's `defaultLayout` | The entry's visual style. Must be one of the theme's `layouts`, or the build fails |
| `theme` | object | none | Per-entry overrides: `background`, `text`, `accent`, `font`. Only the keys the theme allows (its `overrides`); others fail the build |
| `cover` | image | the zine's `defaultCover` | Image for social link previews. `"[[photo.jpg]]"` or a path in `content/` |
| `slug` | text | made from the title | Fixes the address: `slug: kiln-day` → `/entry/kiln-day/` |
| `draft` | true/false | `false` | `true` shows the entry in `npm run dev` only |
| `publish` | true/false | `true` | `false` keeps the note out of the site entirely |
| `aliases` | list | none | Extra names that `[[links]]` can use to point at this entry |
| `event` | object | none | Makes the post an event: `start`, optional `end` and `where`. See [Events and the calendar](events.md) |

Example:

```yaml
---
title: Glaze tests, round two
created: 2026-11-28T16:30
tags: [pottery, progress]
summary: Three cracked, two came out better than anything I've made.
layout: riso
theme:
  accent: "#ffb000"
cover: "[[kiln photo.jpg]]"
---
```

## Gallery items (`content/Gallery`)

| Field | Type | Default | What it does |
|---|---|---|---|
| `title` | text | file name without timestamp | Artwork title |
| `created` | date | timestamp in the file name, else file date | Order in the gallery (newest first) and date shown |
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
| `layout` | text | none (the shell look) | Renders the page in one of the theme's layouts, like a post. Must be one of the theme's `layouts`, or the build fails. The header and footer take the page's look |
| `theme` | object | none | Per-page overrides: `background`, `text`, `accent`, `font`, limited to the theme's `overrides`. A page with `theme:` but no `layout:` uses the theme's default layout |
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

## Dates

Dates can be written as `2026-11-20`, `2026-11-20T17:18` or `2026-11-20T17:18:46`. When a time comes from a file name, it's kept exactly as written. The date shown is always the one in the name, whatever the server's time zone.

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
