# Changelog

## v1.3.0 (2026-12-30)

### `unlisted` for posts and pages

- **New `unlisted: true` frontmatter** for posts and pages. An unlisted post is left off the timeline, the index, RSS, related entries, the calendar and `/events.ics`; an unlisted page is left out of the footer. Both are left out of `/sitemap.xml` and get `noindex, nofollow`. The page itself is still built, so only a direct link or a `[[wikilink]]` reaches it. See [Frontmatter](docs/frontmatter.md).
- **New `getListedEntries()`** in `zine-cms/lib/entries`: every entry except unlisted ones. `getEntries()` now leaves unlisted entries out too. Custom pages that list entries with `getAllEntries()` should switch to `getListedEntries()`.

### `noindex` for posts

- **New `noindex: true` frontmatter** for posts: the entry page gets `<meta name="robots" content="noindex, nofollow">` and is left out of `/sitemap.xml`. The post stays on the timeline, in RSS, the index and related entries. See [Frontmatter](docs/frontmatter.md#posts-contentposts).

### Hero and footer images

- **New `hero:` frontmatter** for posts and pages: a full-width picture at the top. Options: `alt`, `overlay-title` (the title sits on the picture), `cutoff` (a length like `60vh`, or a ratio like `21/9`), `focus` (which part stays in view) and `fade` (fades into the background colour where it meets the text). See [Hero and footer images](docs/frontmatter.md#hero-and-footer-images).
- **New `footer-image:`**, the same at the bottom (without `overlay-title`). Top and bottom pictures are independent.
- **On a post's own page, a footer image runs down to the site footer.** The Related entries move above it, and "See this in the timeline" becomes a capsule centred on the picture, styled like the "↑ Latest" button.
- **Themes tune them per layout** with `--hero-cutoff`, `--hero-ratio`, `--hero-focus`, `--hero-fade`, `--hero-gap`, `--hero-scrim` and `--hero-title-color`, and can style `.zine-hero`. See [Themes](docs/themes.md#hero-and-footer-images).
- **Entry padding is now in variables**, `--entry-pad-y` and `--entry-pad-x`. Layouts that set `padding` on `.entry` should set these instead, so hero and footer images reach the edges.
- **Pages can now set a link preview image** with `thumbnail:`.

### `cover` is renamed `thumbnail`

- **`cover` is now `thumbnail`** in posts, since it's only used for link previews. `cover` is still read, with a sync warning, until you rename it.
- **`defaultCover` is now `defaultThumbnail`** in `src/zine.config.mjs`. `defaultCover` is still read.
- **Upgrading:** rename `cover:` to `thumbnail:` in your notes (e.g. `grep -rl '^cover:' content/ | xargs sed -i '' 's/^cover:/thumbnail:/'` on macOS), and `defaultCover` to `defaultThumbnail` in `src/zine.config.mjs`. Custom pages that read `entry.data.cover` should read `entry.data.thumbnail`.

### Google Analytics, with a cookie consent banner

- **New `googleAnalytics` setting** adds Google Analytics (GA4) with your measurement ID. See [Configuration](docs/configuration.md#google-analytics).
- **A cookie consent banner comes with it by default.** Google's script loads only after a visitor accepts, and their choice is remembered in their browser. A footer link reopens the banner; declining after accepting stops tracking and removes the cookies. `consent: false` turns the banner off and loads analytics on every page.
- **Each zine writes the banner's text** (`banner.message`, `accept`, `decline`, `settings`, and an optional privacy link). The build stops with a clear message if it's missing.
- Nothing is sent to Google from `npm run dev`.

### External links open in a new tab

- **Links to other sites now open in a new tab**, with `rel="noopener"`. This covers markdown links and bare URLs in posts, pages and snippets. Links within the zine (including `[[wikilinks]]`) and links to the zine's own domain (`site.url`) are unchanged. Raw HTML `<a>` tags are left as written.
- **A small icon marks them**, drawn in the link's colour, plus a hidden "(opens in a new tab)" for screen readers (English, French or Spanish, from `lang`). Themes can restyle or hide it with `.external-link::after`.

### Reusable snippets

- **New `content/Snippets/` folder** for text used in several places. `![[Snippet name]]` in any post, page or gallery item pastes the snippet's text in at sync time, so it's edited in one place. Obsidian shows the same embed.
- Snippets are never published on their own; `publish: false` and `forbidTags` apply to them. Snippets can embed snippets; loops are cut with a warning.
- Embeds of other notes are still removed, with a warning that now points to `content/Snippets/`.

### Built-in sitemap

- **Every zine now gets `/sitemap.xml`** from `npm run build`, with no setup. It lists every built page, including your own `src/pages/`, and leaves out:
  - `noindex` pages and the timeline's fragments
  - scheduled entries, until the first build after their publish date
  - everything, when the zine has `indexable: false`
- **The built `robots.txt` points to it.** A `Sitemap:` line is added to the copy in `dist/` (or a basic `robots.txt` is created); `public/robots.txt` isn't changed.
- **New `sitemap` prop on `ZineLayout`:** `sitemap={false}` keeps a custom page out of the sitemap without hiding it from search engines.
- **Upgrading:** nothing is required. `@astrojs/sitemap` can stay, but it's no longer needed: remove `sitemap()` from `astro.config.ts`, `@astrojs/sitemap` from `package.json`, and any `Sitemap: …/sitemap-index.xml` line from `public/robots.txt`. Once it's gone, the build drops that stale line from `robots.txt` by itself. A zine with its own `src/pages/sitemap.xml` keeps it.

## v1.2.0 (2026-12-11)

### Scheduled posts

- **Breaking: `created` is renamed to `published-on`** for posts and gallery items. Rename it in your notes; `created` is no longer read.
- **A future `published-on` schedules a post.** Until that date and time:
  - It stays off the timeline (and its filters and search), the RSS feed and "Related" lists.
  - It's still built: its own page, the index and the calendar (for events) show it, marked "scheduled".
- **No rebuild needed for the timeline.** It checks the visitor's clock and adds posts at the top as their dates arrive, removing their "scheduled" marks. The RSS feed and pages viewed without JavaScript catch up at the next build.
- **New `timeZone` setting:** the zine's one time zone, for publish dates and event times (UTC if unset).

### Times in each visitor's time zone

- **Dates and times convert to each visitor's own time zone,** for posts and events. Pages are still built with times as written; a small script converts them in the browser.
- **Event times** show the visitor's time with the event's own time alongside, e.g. "2:30 – 5:00 AM your time (Thu, Jan 14, 6:30 – 9:00 PM in Vancouver)". There's just one time when the two clocks match.
- **The calendar** places timed events on the visitor's days, and "today", "upcoming" and "past" follow the visitor's clock.
- **What isn't converted:** all-day events keep their dates. Without JavaScript, times show as written with a "(Vancouver time)" label.
- **Breaking: `events.timeZone` is removed.** Events use the zine's `timeZone`. An event held in another zone can set `timeZone` in its own `event:` frontmatter.
- **New components for custom pages:** `LocalDate` and `EventLocalTime`.
- **For custom pages:** `getEntries()` now returns only live entries. `getAllEntries()` and `isLive()` are new. Templates should read `entry.data.publishedOn` instead of `entry.data.created`.

## v1.1.0 (2026-12-10): first release

zine-cms is the engine for zine-style timeline blogs built on [Astro](https://astro.build). A zine is its own repository that includes zine-cms as `core/` and adds its own content, theme and settings; zine-cms provides everything else. This first release includes:

### The timeline

- **One continuous timeline, newest first.** The latest entries render on the page, and older ones load as you scroll. It works without JavaScript too, via the index.
- **Deep links** to any point in time: `/#entry-slug` scrolls straight to an entry, loading older batches if needed.
- **Filters in the address bar:** `?tags=a,b` (all of the tags), `?from=` / `?to=` (a date range) and `?q=` (keyword search over titles, summaries, tags and text), with a bar showing what's filtered and a way to clear it.
- **A standalone page for every entry** at `/entry/<slug>/`, made for sharing. It has title, summary and cover image previews for social media, a canonical link, and up to three **related entries** chosen by shared tags.
- **An index** at `/archive/` with a search form, every topic with its count, and every entry grouped by year.
- **An RSS feed** at `/rss.xml`, with sitemap support through `@astrojs/sitemap`.
- **A floating "↑ Latest" button** that takes readers back to the newest entry once they've scrolled.

### Writing content

- **Content lives in the zine's `content/` folder, in version control:** `Posts/`, `Pages/`, `Attachments/` and optionally `Gallery/`. Organize posts in any subfolders (e.g. `2026/12/`); visitors still see a single timeline, and moving a file never changes its address.
- **Obsidian-friendly markdown.**
  - `![[image]]`, `![[audio]]` and `![[video]]` embeds become images and players.
  - `[[wikilinks]]` link to other entries, showing the target's title.
  - YouTube, Vimeo and Spotify links become embedded players.
  - `==highlights==` render as highlighted text, callouts as blockquotes with a bold title, and `%%comments%%` are removed.
- **Timestamps in file names** like `2026-11-12 1718 Differentiation.md` set the post's date and time, never its title. The title comes from `title:` or the rest of the file name. Addresses come from the title, or `slug:` to pin them; two posts with the same title are told apart by date.
- **Automatic sync.** `npm run dev` and `npm run build` process `content/` on their own, and the dev server re-syncs and reloads as you edit. `npm run sync -- --dry` lists what would publish.
- **Built-in privacy safeguards.**
  - Only known frontmatter fields reach the site.
  - Links to notes outside `content/` become plain text.
  - Media is copied only when a published note uses it.
  - Notes with `publish: false` never leave the repo, and `draft: true` shows only in development.
  - The sync stops and publishes nothing if a note carries one of the zine's `forbidTags`.
- **MDX support**, so a post or page can include the zine's own Astro components.

### Events and calendar

- **Any post can be an event** with `event:` in its frontmatter (start, optional end and place). Events can be all-day, timed or multi-day, and their details show under the title.
- **An optional calendar module:**
  - a month view at `/calendar/`
  - "Upcoming" and "Past events" lists that stay correct in the browser between builds
  - an `/events.ics` feed visitors can subscribe to
  - time zone, path, title, default place and week start are all configurable

### Themes and layouts

- **Swappable themes.** A zine's `theme/` folder holds a `theme.config.mjs` and a `theme.css`. A neutral default theme is included.
- **Per-entry layouts.** Each post picks a visual style with `layout:`, and can override its background, text, accent colour or font with `theme:`.
- **Themes are enforced.** A theme lists the layouts and overrides it allows, and the build fails, naming the post, if anything else is used. That lets a theme guarantee a look, e.g. dark-only.
- **Pages can use layouts and overrides too,** like posts.
- **A header and footer that are always on screen and match the content.**
  - On the timeline, the header takes the look of the entry beneath it and the footer the look of the entry above it.
  - On an entry's page, the header, footer and related entries all take that entry's look.
  - Colours fade between entries, and text switches to black or white when an entry's own colours would be hard to read.
- **Accessible and responsive:** skip link, visible focus, reduced-motion support, and layouts tested down to phone width.

### Site features

- **Standalone pages** from `content/Pages`, listed in the footer in the order you choose.
- **An optional gallery** at `/gallery/`: a grid of artworks with a lightbox, built from `content/Gallery`.
- **An age gate for adult zines** (`adult: true`). The minimum age is configurable (`minAge`), adult rating metadata is added, and search engines can be turned off with `indexable: false`.
- **Custom pages and route overrides:** any page in the zine's `src/pages/` is added, and replaces the built-in route with the same address. Your pages can use the shared `ZineLayout` shell, the timeline and entry components, and helpers like `getEntries()` and `related()`.

### Publishing

- **Release bundles:** `npm run release` builds the zine into a timestamped folder (e.g. `releases/abc-2026-12-10T0007/`) and a zip that extracts to it. Permissions are set so any web server can read the files.
- **GitHub Actions template** (`templates/github/workflows/release.yml`). On every merge to `main`, it builds the zine, publishes a GitHub release with the zip, and uploads the release over FTPS or SFTP. Host, credentials and destination come from repository variables and secrets.
- **Image helpers:**
  - `scripts/clean-image.mjs` removes photo metadata (GPS location, camera) and resizes.
  - `scripts/svg-to-png.mjs` renders drawn cover images for social previews.

### Documentation

- **Guides in `docs/`:** getting started, writing content, a full frontmatter reference, configuration, themes, pages and routes, events, and deploying and updating.
- **`AGENTS.md`** tells AI coding agents how to scaffold a new zine: the questions to ask about purpose, structure, privacy and look and feel, then the files, theme, checks and report.

### Requirements

- Node.js 22 or later
- Astro 7
- A zine repository with `core/` as an npm workspace (see `docs/getting-started.md`)

### Known issues

- Zines without gallery items log an "empty collection" warning for `gallery` during builds. It's harmless.
- Plain FTP isn't supported by the deployment template, by design. Use FTPS or SFTP.
