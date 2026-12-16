# Themes

A theme is the look of a zine: the colours and fonts of the shell (header, footer, pages) and the set of **layouts** a post (or a page) can choose with `layout:`. It lives in the zine's `theme/` folder:

```
theme/
  theme.config.mjs   what the theme offers and allows
  theme.css          how it looks
```

If a zine has no `theme/theme.config.mjs`, it uses the default theme in `core/theme/`.

## Make a new theme

1. Copy the default theme into your zine:

   ```bash
   cp -r core/theme theme
   ```

2. Rename it and list its layouts in `theme/theme.config.mjs`.
3. Set the shell variables and write one `.layout-<name>` block per layout in `theme/theme.css`.
4. Run `npm run dev` and write a test post for each layout.

Restart `npm run dev` after editing `theme.config.mjs`. CSS changes reload on their own.

## `theme.config.mjs`

```js
/** @type {import('zine-cms/lib/types').ThemeConfig} */
export default {
  name: 'my-theme',
  layouts: ['default', 'editorial', 'riso'],
  defaultLayout: 'default',
  overrides: ['background', 'text', 'accent', 'font'],
};
```

| Field | What it does |
|---|---|
| `name` | Shown in error messages |
| `layouts` | The layout names posts may use. Each needs a `.layout-<name>` block in `theme.css` |
| `defaultLayout` | Layout for posts without `layout:`. Defaults to the first in `layouts` |
| `overrides` | Which per-post `theme:` keys are allowed: any of `background`, `text`, `accent`, `font`. `[]` allows none |

**The config is enforced.** If a post or page uses a layout that isn't listed, or an override that isn't allowed, the build fails with a message naming the post. In `npm run dev` the error shows in the browser. That's how a theme can guarantee a look. For example, a dark-only theme lists only dark layouts and allows only `accent` and `font`:

```js
export default {
  name: 'dark-only',
  layouts: ['noir', 'neon', 'velvet'],
  defaultLayout: 'noir',
  overrides: ['accent', 'font'],
};
```

## `theme.css`

### 1. The shell

Set these variables on `:root`:

| Variable | Used for |
|---|---|
| `--shell-bg` | page background |
| `--shell-fg` | text |
| `--shell-muted` | dates, secondary text, inactive nav |
| `--shell-accent` | links, focus outlines, highlights |
| `--shell-line` | borders and dividers (usually `--shell-fg` at low opacity) |
| `--shell-font` | body text |
| `--shell-mono` | header, footer, dates, tags, small UI text |
| `--shell-display` | logo, page titles, age-gate title |

```css
:root {
  color-scheme: light;   /* or dark: also styles form controls and scrollbars */
  --shell-bg: #fbf7ef;
  --shell-fg: #1f1a17;
  --shell-muted: #6e655c;
  --shell-accent: #ff4f79;
  --shell-line: #1f1a1726;
  --shell-font: system-ui, sans-serif;
  --shell-mono: ui-monospace, Menlo, monospace;
  --shell-display: 'Arial Black', Impact, sans-serif;
}
```

You can also style shell elements directly: `.shell-header`, `.shell-logo`, `.shell-footer`, `.to-latest`, `.page`, `.filter-bar`, `.archive`, `.gallery`, `.age-gate`.

**The header and footer always stay on screen, and take the look of the entry next to them.**
- On the timeline, the header matches the entry under it (the highest visible one), and the footer matches the entry above it (the lowest visible one).
- On an entry's own page, both match that entry, and so does the rest of the page around it (the Related block and the "See this in the timeline" link). On other pages they use the shell look.

This works by setting `--shell-bg`, `--shell-fg`, `--shell-accent`, `--shell-muted` and `--shell-line` on the header/footer from the entry's colours (including per-post overrides), and copying its background texture. So write shell styles with the `--shell-*` variables, and they'll follow along.
- **Fonts and sizes** stay the shell's, so the header never changes height while scrolling.
- **Low contrast:** if an entry's text and background are too close to read, the header/footer switch to black or white text.

The floating "↑ Latest" button on the timeline sits just above the footer and shares its colours.

### 2. Layouts

Every entry is an `<article class="entry layout-<name>">`. A layout block sets the entry's variables, and can style anything inside it:

| Variable | Used for |
|---|---|
| `--e-bg` | entry background |
| `--e-fg` | entry text |
| `--e-accent` | links and tags in the entry |
| `--e-font` | entry body font |
| `--e-head` | entry title font (defaults to `--e-font`) |

```css
/* riso — risograph print: paper grain, two inks */
.layout-riso {
  --e-bg: #f3ecdc;
  --e-fg: #22305f;
  --e-accent: #ff4f79;
  --e-font: 'Courier New', monospace;
  --e-head: 'Arial Black', sans-serif;
  background-image: radial-gradient(#22305f14 1px, transparent 1px);
  background-size: 6px 6px;
}
.layout-riso .entry-title {
  text-transform: uppercase;
  text-shadow: 3px 3px 0 var(--e-accent);
}
.layout-riso .entry-body img {
  filter: grayscale(1) contrast(1.2);
  box-shadow: 6px 6px 0 var(--e-accent);
}
```

Use `var(--e-…)` inside layout rules rather than fixed colours, so per-post overrides keep working.

Links to other sites carry `class="external-link"` and show a small "opens in a new tab" icon via `.external-link::after`. Restyle it there, swap the icon by setting `--external-link-icon` to another `url(…)` SVG, or hide it with `display: none`.

A layout that should look like the shell can be empty:

```css
.layout-default {
}
```

### Pages with a layout

A page from `content/Pages` that sets `layout:` (or `theme:`) is rendered with the same structure as an entry, plus a `page-entry` class, so every layout works on pages without extra CSS:

```
article.entry.page-entry.layout-<name>
  .entry-inner > header.entry-head > h1.entry-title
               > .entry-body
```

Pages have no date, tags or event line. To style layouts differently on pages, use `.page-entry.layout-<name>`. Pages without a layout keep using `.page`.

### Elements inside an entry

```
article.entry.layout-<name>       background, padding
  .entry-inner                    centred column (max-width: var(--measure), 40rem by default)
    header.entry-head
      time                        date
      .entry-title > a            title
    p.entry-event                 when/where line, for posts with `event:` (.entry-event-label, time, .entry-event-where, .entry-event-cal)
    .entry-body                   the post: p, h2, img, video, audio, blockquote, pre, table, mark, .embed (iframes)
    footer.entry-tags > a         #tags
  .zine-hero.zine-hero-bottom     `footer-image:` (see below)
```

With a `hero:`, a `.zine-hero.zine-hero-top` comes first in the article, before `.entry-inner`. With `overlay-title: true`, the `header.entry-head` moves into it, inside `.zine-hero-title > .zine-hero-title-inner`.

To change the column width for one layout: `.layout-wide .entry-inner { max-width: 60rem; }`.

### How per-post overrides work

A post's `theme:` values are applied as inline variables on its article: `background` sets `--e-bg`, `text` sets `--e-fg`, `accent` sets `--e-accent`, `font` sets `--e-font`. They override the layout's values, which is why layout rules should use the variables.

### Hero and footer images

`hero:` and `footer-image:` (see [Frontmatter](frontmatter.md#hero-and-footer-images)) render as:

```
div.zine-hero.zine-hero-top           (or .zine-hero-bottom; plus .is-faded, .has-title, and .in-shell on shell-look pages)
  img
  .zine-hero-title > .zine-hero-title-inner > header.entry-head   (overlay-title only)
```

In an entry or a page with a layout, they reach the article's edges and take the place of its top or bottom padding (the article gets `.has-hero` / `.has-footer-image`). On a page in the shell look, they sit before and after `.page`, full width.

Tune them per layout with variables:

| Variable | Default | Used for |
|---|---|---|
| `--hero-cutoff` | none | The most of the picture shown, e.g. `70vh` |
| `--hero-ratio` | the picture's own | A fixed shape, e.g. `21/9` |
| `--hero-focus` | `center` | The part kept in view when it's cut |
| `--hero-fade` | `40%` | How far the fade into the background reaches (when the post sets `fade`) |
| `--hero-gap` | `2rem` | Space between the picture and the text |
| `--hero-scrim` | the background at 85% | Shade behind a title laid on the picture |
| `--hero-title-color` | the text colour | That title's colour |

A post's `cutoff`, `focus` and `fade` are set inline, so they win over these.

```css
/* velvet: cinematic heroes, title in the accent colour */
.layout-velvet {
  --hero-cutoff: 70vh;
  --hero-title-color: var(--e-accent);
}
.layout-velvet .zine-hero img {
  filter: saturate(0.8) contrast(1.1);
}
/* no footer images on the timeline, only on the post's own page */
.timeline-list .zine-hero-bottom {
  display: none;
}
```

On an entry's own page with a footer image, the article gets `.is-permalink`, `aside.related` moves inside it (before the picture), and the timeline link is an `a.timeline-capsule` inside `.zine-hero-bottom > .zine-hero-overlay`. The capsule uses the `--shell-*` colours, like `.to-latest`.

**A layout that changes the entry's padding** should set `--entry-pad-y` and `--entry-pad-x` instead of `padding`, so the pictures still reach the edges. A layout that widens `.entry-inner` should widen `.zine-hero-title-inner` to match, so an overlaid title lines up with the text.

## The events calendar

If the zine turns on `events`, the calendar page uses these classes (styles in `core/styles/events.css`, all built on `--shell-*`):

```
.events-page .events-intro .events-subscribe
.cal > .cal-month > .cal-head (h2, .cal-nav button)
     > .cal-grid > .cal-dow, .cal-day(.is-out, .is-today) > .cal-num, a.cal-event[data-layout] > time
.ev-section > ul.ev-list > li.ev-item[data-layout] > .ev-date (span, b), h3, .ev-meta, .ev-summary
details.ev-past > summary, .ev-list   .ev-empty
```

`.cal-event` takes its colour from `--ev` (default `--shell-accent`). Set it per layout to colour events by their post's look:

```css
.cal-event[data-layout='riso'] { --ev: #ff4f79; }
```

## Good practice

- **Contrast:** check text against background for every layout (aim for WCAG AA, 4.5:1 for body text).
- **Small screens:** test at 375px wide. Undo rotations and large offsets in a `@media (max-width: 30rem)` block.
- **Motion:** core already turns off animations for visitors who ask for reduced motion.
- **Fonts:** system fonts need no setup. For web fonts, add the font files to `public/fonts/` and declare them with `@font-face` in `theme.css`. Serving them yourself avoids a request to a font service.
- **Neighbours:** entries sit one after another in the timeline, so look at how your layouts read next to each other.

## Custom styles beyond the theme

Styles for your zine's own pages (e.g. a landing page) can also go in `theme.css`: it's loaded on every page.
