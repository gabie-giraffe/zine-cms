# Getting started: make a new zine

You need Node.js 22 or later and git.

## 1. Create the folder and add the core

```bash
mkdir my-zine && cd my-zine
git init
git submodule add https://github.com/<you>/zine-cms.git core
```

(Or copy zine-cms into `core/` if you'd rather not use a submodule. See [Deploying and updating](deploying.md).)

## 2. Add the files a zine needs

**`package.json`**

```json
{
  "name": "my-zine",
  "private": true,
  "type": "module",
  "workspaces": ["core"],
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "sync": "node core/sync/cli.mjs"
  },
  "dependencies": {
    "astro": "^7.4.14",
    "@astrojs/mdx": "^8.1.6",
    "zine-cms": "*"
  }
}
```

`"workspaces": ["core"]` is what lets the zine import `zine-cms` from the `core/` folder.

**`astro.config.ts`**

```ts
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import zine from 'zine-cms';
import site from './src/zine.config.mjs';

export default defineConfig({
  site: site.url,
  trailingSlash: 'always',
  integrations: [zine(site), mdx()],
});
```

**`src/zine.config.mjs`**: your zine's settings. All options are listed in [Configuration](configuration.md).

```js
/** @type {import('zine-cms/lib/types').SiteConfig} */
export default {
  name: 'My Zine',
  tagline: 'Things I make and think about.',
  url: 'https://my-zine.example',
  lang: 'en',
  nav: [
    { label: 'Timeline', href: '/' },
    { label: 'Index', href: '/archive/' },
    { label: 'About', href: '/about/' },
  ],
};
```

**`src/content.config.ts`**

```ts
export { collections } from 'zine-cms/lib/collections';
```

**`tsconfig.json`** (lets your editor understand the `@zine/…` imports)

```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist", "core/node_modules"],
  "compilerOptions": {
    "allowJs": true,
    "paths": {
      "@zine/site/*": ["./src/*"],
      "@zine/theme/*": ["./theme/*"]
    }
  }
}
```

**`.gitignore`**

```
node_modules/
dist/
.astro/
.zine/
public/media/
.DS_Store
```

**`public/robots.txt`**

```
User-agent: *
Disallow: /fragment/
```

Don't add a `Sitemap:` line: the build adds one pointing to the zine's `/sitemap.xml`. See [Sitemap and robots.txt](pages-and-routes.md#sitemap-and-robotstxt).

## 3. Add content

```
content/
  Posts/2026/12/2026-12-07 Hello.md
  Pages/about.md
```

```markdown
---
summary: My first entry.
---

Hello, world.
```

See [Writing content](writing.md) for everything you can put in a note.

## 4. Add a theme (optional)

Without a `theme/` folder, the zine uses the default theme in `core/theme/`. To make your own, copy it:

```bash
cp -r core/theme theme
```

Then follow [Themes](themes.md).

## 5. Run it

```bash
npm install
npm run dev       # http://localhost:4321, live-reloads as you edit content/
npm run build     # static site in dist/
```
