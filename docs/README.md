# zine-cms documentation

zine-cms is the engine behind zine-style timeline blogs built with [Astro](https://astro.build). The engine provides the timeline, entry pages, index, gallery, RSS feed, sitemap, age gate, an optional events calendar and the content sync. Each zine brings its own content, theme, settings and any custom pages.

| Guide | What's in it |
|---|---|
| [Getting started](getting-started.md) | Make a new zine from scratch and run it |
| [Writing content](writing.md) | Folders, file names, titles, Obsidian syntax, media, links |
| [Frontmatter reference](frontmatter.md) | Every supported frontmatter field for posts, gallery items and pages |
| [Configuration](configuration.md) | Every option in `src/zine.config.mjs` |
| [Themes](themes.md) | How themes work and how to make a new one |
| [Pages and routes](pages-and-routes.md) | Built-in routes, custom pages, overriding routes, helpers |
| [Events and the calendar](events.md) | Event posts, the optional calendar page and `.ics` feed |
| [Deploying and updating](deploying.md) | Building, hosting, the core as a git submodule, updating |
| [AGENTS.md](../AGENTS.md) | For AI agents: how to scaffold a new zine, including the questions to ask you |

## The pieces of a zine

```
my-zine/
  core/          zine-cms (this repo), as a git submodule or copy
  content/       the writing: Posts/, Gallery/, Pages/, Snippets/, Attachments/
  theme/         the look: theme.config.mjs + theme.css (optional; falls back to core/theme)
  src/           zine.config.mjs, content.config.ts, and any custom pages/components
  public/        static files (favicon, robots.txt…)
  astro.config.ts
  package.json
```

## How it works

1. `npm run dev` or `npm run build` starts Astro, which loads the zine-cms integration from `astro.config.ts`.
2. The integration **syncs** `content/` into `.zine/content/`. Along the way it converts Obsidian syntax, keeps only known frontmatter fields, and copies embedded media into `public/media/`. Both outputs are generated and git-ignored. In dev, the sync re-runs whenever a file in `content/` changes.
3. The integration **adds the routes**: timeline, entry pages, index, pages, gallery, RSS. A route is skipped when the zine has its own file for it in `src/pages/`.
4. Pages render with the zine's **theme**. The theme's `theme.config.mjs` also decides which layouts posts may use, and the build fails if a post asks for anything else.
5. After `npm run build`, the integration writes **`sitemap.xml`** from the built pages and points the built `robots.txt` at it.
