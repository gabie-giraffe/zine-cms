# zine-cms

The engine for zine-style timeline blogs on [Astro](https://astro.build). A zine brings its own content, theme and settings; zine-cms provides the infinite-scroll timeline, entry pages, filters, index, gallery, RSS, a sitemap, an age gate, an optional events calendar, and a sync that turns Obsidian-style markdown into pages.

```
my-zine/
  core/       ← this repo
  content/    Posts/ (any subfolders, e.g. 2026/12/), Gallery/, Pages/, Snippets/, Attachments/
  theme/      theme.config.mjs + theme.css
  src/        zine.config.mjs, content.config.ts, custom pages
  public/
```

```bash
npm install
npm run dev              # syncs content/ and live-reloads as you edit
npm run build            # → dist/
npm run sync -- --dry    # list what would publish
```

## Documentation

- [Getting started](docs/getting-started.md): make a new zine
- [Writing content](docs/writing.md): folders, file names and titles, Obsidian syntax, media, links
- [Frontmatter reference](docs/frontmatter.md): every supported field
- [Configuration](docs/configuration.md): `src/zine.config.mjs`
- [Themes](docs/themes.md): how themes work and how to make one
- [Pages and routes](docs/pages-and-routes.md): built-in routes, custom pages, helpers
- [Events and the calendar](docs/events.md): event posts, the optional calendar and `.ics` feed
- [Deploying and updating](docs/deploying.md): hosting, the core as a git submodule

## Using an AI agent

[AGENTS.md](AGENTS.md) tells AI coding agents how to scaffold a new zine on zine-cms: the questions to ask (purpose, structure, privacy, look and feel), then the files, theme, checks and report. Ask your agent to "create a new zine using zine-cms".
