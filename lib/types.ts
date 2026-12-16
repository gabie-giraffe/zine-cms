export interface NavLink {
  label: string;
  href: string;
}

/** A zine's settings, in its src/zine.config.mjs. */
export interface SiteConfig {
  /** Display name, e.g. "My Zine" */
  name: string;
  tagline?: string;
  /** Public URL with no trailing slash. Used for canonical links, RSS and social previews. */
  url: string;
  lang: string;
  author?: string;
  /** Where the timeline lives: "/" (default) or e.g. "/blog/" when the home page is something else. */
  timelineBase?: string;
  /** Adds the /gallery/ page, built from content/Gallery. */
  gallery?: boolean;
  nav: NavLink[];
  /** Profiles shown in the footer (rel="me"). Leave empty on zines that must stay unlinked. */
  social?: NavLink[];
  /** Adds an age gate (18+ unless `minAge` says otherwise) and adult rating meta. */
  adult?: boolean;
  /** Minimum age the age gate asks visitors to confirm, e.g. 19 where that's the age of majority. Default 18. */
  minAge?: number;
  /** Set false to ask search engines not to index the zine. */
  indexable?: boolean;
  /** Social link preview image for posts and pages without their own `thumbnail`, e.g. '/og.png' from public/. */
  defaultThumbnail?: string;
  /** @deprecated Renamed `defaultThumbnail`; still read as a fallback. */
  defaultCover?: string;
  /** Short name for release bundles: `npm run release` → releases/<releaseName>-YYYY-MM-DDThhmm.zip */
  releaseName?: string;
  /** The content sync stops if a note carries one of these tags. */
  forbidTags?: string[];
  /**
   * The zine's IANA time zone, e.g. 'America/Vancouver': the dates and times you write (publish dates, event times)
   * are in this zone. An event can name its own with `event.timeZone`. Default 'UTC'.
   */
  timeZone?: string;
  /** Turns on the events calendar: posts with an `event:` appear at `/calendar/` and in `/events.ics`. */
  events?: EventsConfig;
  /** Google Analytics (GA4), with a cookie consent banner by default. Off when absent or `id` is empty. */
  googleAnalytics?: GoogleAnalyticsConfig;
}

/** Google Analytics and its cookie consent banner. */
export interface GoogleAnalyticsConfig {
  /** GA4 measurement ID, e.g. "G-XXXXXXXXXX". Empty turns analytics off. */
  id: string;
  /** Ask visitors first, with a banner; nothing loads until they accept. Default true. */
  consent?: boolean;
  /** The banner's text, written by each zine. Required when `consent` is on. */
  banner?: ConsentBannerCopy;
}

export interface ConsentBannerCopy {
  /** The banner's message, plain text. */
  message: string;
  /** Accept button. */
  accept: string;
  /** Decline button. */
  decline: string;
  /** Footer link that reopens the banner, so visitors can change their mind. */
  settings: string;
  /** Optional link after the message, e.g. "/privacy/". */
  privacyHref?: string;
  /** Text of that link. Default: the address. */
  privacyLabel?: string;
  /** Name screen readers announce for the banner. Default: the message. */
  label?: string;
}

/** The optional events calendar module. */
export interface EventsConfig {
  /** Address of the calendar page. Default "/calendar/". */
  path?: string;
  /** Calendar page heading and browser title. Default "Events". */
  title?: string;
  /** A short line under the heading. Markdown isn't supported; plain text. */
  intro?: string;
  /** Shown for events without `where:`. Default: nothing. */
  defaultWhere?: string;
  /** Publish /events.ics so visitors can subscribe in a calendar app. Default true. */
  ics?: boolean;
  /** First day of the week in the month grid: 0 = Sunday (default), 1 = Monday. */
  weekStart?: 0 | 1;
}

/** A theme's settings, in theme/theme.config.mjs. */
export interface ThemeConfig {
  name: string;
  /** Entry layouts this theme styles. Posts may only use these. */
  layouts: string[];
  /** Layout for posts that don't set one. Defaults to the first layout. */
  defaultLayout?: string;
  /** Which per-post `theme:` overrides posts may use. */
  overrides?: Array<'background' | 'text' | 'accent' | 'font'>;
}
