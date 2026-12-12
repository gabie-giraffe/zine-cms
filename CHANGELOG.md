# Changelog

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
