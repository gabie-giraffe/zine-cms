# Configuration: `src/zine.config.mjs`

```js
/** @type {import('zine-cms/lib/types').SiteConfig} */
export default {
  name: 'My Zine',
  tagline: 'Things I make and think about.',
  url: 'https://my-zine.example',
  lang: 'en',
  author: 'Me',
  timelineBase: '/',
  gallery: false,
  nav: [
    { label: 'Timeline', href: '/' },
    { label: 'Index', href: '/archive/' },
    { label: 'About', href: '/about/' },
  ],
  social: [],
  adult: false,
  minAge: 18,
  indexable: true,
  defaultThumbnail: undefined,
  forbidTags: ['private'],
  timeZone: 'UTC',
  events: undefined,
};
```

| Option | Required | Default | What it does |
|---|---|---|---|
| `name` | yes | | Zine name: header, browser title, RSS, link previews |
| `tagline` | | none | Short description: home page meta description, RSS |
| `url` | yes | | Public address, no trailing slash. Used for canonical links, sitemap, RSS and social preview images |
| `lang` | yes | | Language code (`en`, `fr`, `es`…). Also used to format dates |
| `author` | | `name` | Shown in the footer copyright |
| `timelineBase` | | `'/'` | Where the timeline lives. Use e.g. `'/blog/'` when the home page is your own `src/pages/index.astro` |
| `gallery` | | `false` | `true` adds `/gallery/`, built from `content/Gallery` |
| `nav` | yes | | Header links: `{ label, href }` |
| `social` | | `[]` | Footer links to your profiles, marked `rel="me"` (Mastodon uses this to verify you) |
| `adult` | | `false` | `true` shows an age confirmation before the zine (remembered per browser) and adds adult rating meta |
| `minAge` | | `18` | The age the gate asks visitors to confirm, e.g. `19` where that's the age of majority. Raising it asks returning visitors again |
| `indexable` | | `true` | `false` asks search engines not to index the zine, and skips `/sitemap.xml` (see [Sitemap and robots.txt](pages-and-routes.md#sitemap-and-robotstxt)) |
| `defaultThumbnail` | | none | Social preview image for posts and pages without their own `thumbnail`, e.g. `'/og.png'` from `public/` |
| `releaseName` | | none | Short name used by `npm run release`, e.g. `'gso'` → `releases/gso-2026-12-09T0801.zip` |
| `forbidTags` | | `[]` | If any note in `content/` carries one of these tags, the sync stops and publishes nothing |
| `timeZone` | | `'UTC'` | The zine's IANA time zone, e.g. `'America/Vancouver'`. A scheduled post joins the timeline at its date and time there. Visitors see dates and times converted to their own time zone. An event held elsewhere can name its own with `event.timeZone`. See [wall-clock time](frontmatter.md#wall-clock-time) |
| `events` | | none | Turns on the events calendar (`/calendar/` and `/events.ics`), e.g. `{}`. See [Events and the calendar](events.md) |
| `googleAnalytics` | | none | Adds Google Analytics, behind a cookie consent banner by default. See [Google Analytics](#google-analytics) |

You can export more things from this file for your own pages to use. The hypnotherapy zine, for example, exports a `booking` object:

```js
export const booking = { status: 'soon', url: '', email: 'hello@example.com' };
```

```astro
---
import { booking } from '../zine.config.mjs';
---
```

The settings file is plain JavaScript (`.mjs`) so the `npm run sync` command can read it without a build step.

## Google Analytics

```js
googleAnalytics: {
  id: 'G-XXXXXXXXXX',
  consent: true, // the default: ask first
  banner: {
    message: 'This site uses cookies from Google Analytics to understand how visitors find and use it.',
    accept: 'Accept',
    decline: 'Decline',
    settings: 'Cookie settings',
    privacyHref: '/privacy/',
    privacyLabel: 'Privacy',
  },
},
```

| Option | Required | Default | What it does |
|---|---|---|---|
| `id` | yes | | Your GA4 measurement ID. Empty turns analytics off, so you can keep the block in place |
| `consent` | | `true` | `true` shows a cookie consent banner, and Google's script loads only after the visitor accepts. `false` loads it on every page with no banner |
| `banner` | with `consent` | | The banner's text. Each zine writes its own; the build stops if it's missing. See below |

`banner` fields:

| Field | Required | What it is |
|---|---|---|
| `message` | yes | The banner's text (plain text) |
| `accept` | yes | Accept button |
| `decline` | yes | Decline button |
| `settings` | yes | Footer link that reopens the banner, so visitors can change their mind |
| `privacyHref` | | A link after the message, e.g. `'/privacy/'` |
| `privacyLabel` | | That link's text. Default: the address |
| `label` | | Name screen readers announce for the banner. Default: the message |

How it behaves:

- **The choice is remembered** in the visitor's browser. The banner doesn't come back until they click the footer's settings link.
- **Declining after accepting** stops tracking right away and removes Google Analytics' cookies.
- **Both buttons look equally easy to pick**, as privacy laws like the GDPR expect. The banner uses the `--shell-*` colours, so it fits any theme; restyle it with `.cookie-banner` in `theme.css`.
- **Nothing is sent from `npm run dev`**, so testing doesn't count as visits. The banner still shows, and accepting logs a note in the browser console.
- Describe Google Analytics on your privacy page.

