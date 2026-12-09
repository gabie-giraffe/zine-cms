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
  /** Adds an 18+ gate and adult rating meta. */
  adult?: boolean;
  /** Set false to ask search engines not to index the zine. */
  indexable?: boolean;
  defaultCover?: string;
  /** Short name for release bundles: `npm run release` → releases/<releaseName>-YYYY-MM-DDThhmm.zip */
  releaseName?: string;
  /** The content sync stops if a note carries one of these tags. */
  forbidTags?: string[];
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
