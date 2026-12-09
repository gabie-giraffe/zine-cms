// zine-cms Astro integration.
//
//   import zine from 'zine-cms';
//   import site from './src/zine.config.mjs';
//   export default defineConfig({ site: site.url, integrations: [zine(site), mdx(), sitemap()] });
//
// It:
//  - syncs content/ → .zine/content + public/media on `astro dev` / `astro build` (and on every change in dev)
//  - points `@zine/site` at the zine's src/ and `@zine/theme` at its theme/ (or the default theme here)
//  - adds the blog routes, unless the zine has its own file for that route in src/pages/
//  - adds the events calendar and /events.ics when the zine sets `events`
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runSync } from './sync/sync.mjs';

const CORE = path.dirname(fileURLToPath(import.meta.url));

/** @param {import('./lib/types').SiteConfig} site */
export default function zine(site) {
  return {
    name: 'zine-cms',
    hooks: {
      'astro:config:setup': ({ config, command, injectRoute, updateConfig, logger }) => {
        const root = fileURLToPath(config.root);
        const themeDir = fs.existsSync(path.join(root, 'theme', 'theme.config.mjs'))
          ? path.join(root, 'theme')
          : path.join(CORE, 'theme');

        const sync = () => {
          try {
            const r = runSync({ root, forbidTags: site.forbidTags });
            logger.info(r.summary);
            for (const w of r.warnings) logger.warn(w);
          } catch (e) {
            if (command === 'build') throw e;
            logger.error(e.message);
          }
        };
        sync();

        if (command === 'dev') {
          const dir = path.join(root, 'content');
          let timer;
          try {
            fs.watch(dir, { recursive: true }, () => {
              clearTimeout(timer);
              timer = setTimeout(sync, 250);
            });
          } catch {
            logger.warn('Could not watch content/ for changes; restart `npm run dev` after editing notes.');
          }
        }

        updateConfig({
          vite: {
            resolve: {
              alias: [
                { find: '@zine/site', replacement: path.join(root, 'src') },
                { find: '@zine/theme', replacement: themeDir },
              ],
            },
          },
        });

        const base = (site.timelineBase ?? '/').replace(/(.)\/$/, '$1');
        const routes = [
          [base, 'timeline.astro'],
          ['/entry/[slug]', 'entry.astro'],
          ['/fragment/[slug]', 'fragment.astro'],
          ['/archive', 'archive.astro'],
          ['/[page]', 'page.astro'],
          ['/rss.xml', 'rss.xml.ts'],
          ['/timeline.json', 'timeline.json.ts'],
          ...(site.gallery ? [['/gallery', 'gallery.astro']] : []),
          ...(site.events
            ? [
                [(site.events.path ?? '/calendar/').replace(/(.)\/$/, '$1'), 'calendar.astro'],
                ...(site.events.ics === false ? [] : [['/events.ics', 'events.ics.ts']]),
              ]
            : []),
        ];
        for (const [pattern, file] of routes) {
          if (hasOwnPage(root, pattern)) {
            logger.info(`Using src/pages for ${pattern}`);
            continue;
          }
          injectRoute({ pattern, entrypoint: path.join(CORE, 'routes', file) });
        }
      },
    },
  };
}

function hasOwnPage(root, pattern) {
  const p = path.join(root, 'src', 'pages', pattern === '/' ? 'index' : pattern.slice(1));
  const exts = ['.astro', '.ts', '.js', '.md', '.mdx'];
  return exts.some((e) => fs.existsSync(p + e) || fs.existsSync(path.join(p, 'index' + e)));
}
