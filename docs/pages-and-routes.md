# Pages and routes

## Built-in routes

| Address | What it shows |
|---|---|
| `timelineBase` (default `/`) | The timeline: the 10 newest entries, with older ones loading as you scroll, and a floating "↑ Latest" button back to the top |
| `…?tags=a,b` | Entries with all of those tags |
| `…?from=2026-01-01&to=2026-06-30` | Entries in a date range |
| `…?q=glaze` | Keyword search (title, summary, tags, text) |
| `…#<slug>` | Jumps to that entry in the timeline, loading older batches if needed |
| `/entry/<slug>/` | One entry on its own, with related entries (by shared tags). The address to share on social media. Header and footer take the entry's look |
| `/archive/` | Index: search form, topics, every entry by year. Works without JavaScript |
| `/<page>/` | A page from `content/Pages` |
| `/gallery/` | Gallery grid with lightbox (if `gallery: true`) |
| `/calendar/` | Events calendar: month grid, upcoming and past events (if `events` is set; address from `events.path`). See [Events and the calendar](events.md) |
| `/events.ics` | The events as a calendar subscription feed (if `events` is set and `events.ics` isn't `false`) |
| `/rss.xml` | RSS feed |
| `/sitemap.xml` | Sitemap for search engines, written by `npm run build`. See [Sitemap and robots.txt](#sitemap-and-robotstxt) |
| `/timeline.json`, `/fragment/<slug>/` | Used by the timeline while scrolling; not for visitors |

## Sitemap and robots.txt

Every zine gets a sitemap with no setup. At the end of `npm run build`, zine-cms writes `dist/sitemap.xml` from the pages that were actually built, using `url` from `src/zine.config.mjs` as the address. It isn't made by `astro dev`.

**What it lists:** every built page, including your own pages in `src/pages/`, except:

- the error pages (`404`, `500`)
- posts with `noindex: true` in their frontmatter, and posts and pages with `unlisted: true`
- pages with `noindex` (the `noindex` prop on `ZineLayout`, or any `<meta name="robots">` containing `noindex`), which includes the timeline's `/fragment/…` pages
- pages with `sitemap={false}` on `ZineLayout`
- scheduled entries: a post whose `published-on` is still to come stays out until the first build after that date

**When there's no sitemap:**

- `indexable: false`: the zine asks search engines to stay away, so no sitemap is written
- no `url` in `src/zine.config.mjs`: the build warns and skips it
- the zine has its own `src/pages/sitemap.xml.ts` (or similar): yours is kept, and zine-cms writes nothing

**robots.txt:** search engines find the sitemap through a `Sitemap:` line in `robots.txt`, so the build adds `Sitemap: <url>/sitemap.xml` to the copy in `dist/`. Your `public/robots.txt` stays as you wrote it, without that line. If the zine has no `public/robots.txt`, a basic one is created in `dist/`:

```
User-agent: *
Disallow: /fragment/

Sitemap: https://my-zine.example/sitemap.xml
```

You can also submit `https://<domain>/sitemap.xml` in Google Search Console or Bing Webmaster Tools, but it isn't required.

**Don't add `@astrojs/sitemap`.** zine-cms already makes the sitemap. Zines set up with it before can remove it; the upgrade steps are in the [changelog](../CHANGELOG.md) under "Built-in sitemap".

## Add your own pages

Any file in `src/pages/` becomes a page, as usual in Astro. Wrap it in `ZineLayout` to get the zine's header, footer and theme:

```astro
---
// src/pages/now.astro → /now/
import ZineLayout from 'zine-cms/layouts/ZineLayout.astro';
---

<ZineLayout title="Now" description="What I'm up to these days.">
  <div class="page">
    <h1>Now</h1>
    <p>…</p>
  </div>
</ZineLayout>
```

`ZineLayout` props:

| Prop | What it does |
|---|---|
| `title` | Page title (browser tab: "title · zine name") |
| `description` | Meta description / link preview text |
| `image` | Social preview image |
| `type` | `'website'` (default) or `'article'` |
| `noindex` | `true` asks search engines to skip this page (and leaves it out of the sitemap) |
| `sitemap` | `false` leaves the page out of `/sitemap.xml` while still letting search engines index it |
| `bare` | `true` hides the header, for a standalone feel (core routes never use it) |

Useful classes: `.page` (a centred column of text) and `.page-wide` (a wider column).

## Replace a built-in route

If `src/pages/` has a file for a built-in route, zine-cms uses yours instead. For example:

- `src/pages/index.astro` replaces the timeline at `/`. Set `timelineBase: '/blog/'` to move the timeline elsewhere.
- `src/pages/archive.astro` replaces the index.
- `src/pages/entry/[slug].astro` replaces entry pages.

The dev server logs `Using src/pages for …` for each one it skips.

## Use zine-cms pieces in your pages

```astro
---
import ZineLayout from 'zine-cms/layouts/ZineLayout.astro';
import Entry from 'zine-cms/components/Entry.astro';
import Timeline from 'zine-cms/components/Timeline.astro';
import LocalDate from 'zine-cms/components/LocalDate.astro';
import { getEntries, excerpt, related, allTags } from 'zine-cms/lib/entries';
import site from '../zine.config.mjs';

const entries = await getEntries(); // entries on the timeline, newest first (drafts too in dev, never unlisted ones)
const latest = entries.slice(0, 3);
---

<ZineLayout>
  {latest.map((e) => (
    <article class="card">
      <LocalDate date={e.data.publishedOn} lang={site.lang} />
      <h3><a href={`/entry/${e.id}/`}>{e.data.title}</a></h3>
      <p>{excerpt(e, 140)}</p>
    </article>
  ))}
</ZineLayout>
```

| Helper | Returns |
|---|---|
| `getEntries()` | Entries on the timeline (publish date reached when the site was built, not unlisted), newest first |
| `getListedEntries()` | Every entry except unlisted ones, scheduled ones included, newest first. Use it to list entries |
| `getAllEntries()` | Every entry, scheduled and unlisted ones included, newest first. Use it only to make a page per entry |
| `isLive(entry)` | Whether the entry's publish date has arrived (as of the build) |
| `excerpt(entry, n)` | The entry's `summary`, or its first `n` characters |
| `formatDate(date, lang)` | e.g. "December 7, 2026", as written (in the zine's time zone). For dates on pages, prefer `LocalDate`, which visitors see in their own time zone |
| `related(entry, all, n)` | Up to `n` entries sharing the most tags |
| `allTags(entries)` | `[tag, count]` pairs, most used first |

| Component | Props |
|---|---|
| `Entry` | `entry`, `timelineBase`, `lang`, `headingLevel` (1 or 2) |
| `Timeline` | `entries`, `base`, `lang`, `batch` (default 10), `timeZone` (for revealing scheduled posts in the browser) |
| `LocalDate` | `date` (e.g. `entry.data.publishedOn`), `lang`: a date shown in the visitor's time zone |
| `EventLocalTime` | `ev` (from `getEvents()` or `toEvent()`), `lang`: an event's date and time, shown in the visitor's time zone |
| `Related` | `items`, `lang`, `title` |
| `ArchiveIndex` | `entries`, `base`, `lang` |
| `Gallery` | `items` (from `getCollection('gallery')`), `lang` |
| `EventCalendar` | `events` (from `getEvents()` in `zine-cms/lib/events`), `lang`, `timeZone`, `weekStart` |

Pages from `content/Pages` are available with `getCollection('pages')` from `astro:content`.

## Your own components

Put them in `src/components/` and import them with a relative path. To use them inside a post, write the post as `.mdx` (see [Writing content](writing.md#custom-components-mdx)).
