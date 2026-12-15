// zine-cms Astro integration.
//
//   import zine from 'zine-cms';
//   import site from './src/zine.config.mjs';
//   export default defineConfig({ site: site.url, integrations: [zine(site), mdx()] });
//
// It:
//  - syncs content/ → .zine/content + public/media on `astro dev` / `astro build` (and on every change in dev)
//  - points `@zine/site` at the zine's src/ and `@zine/theme` at its theme/ (or the default theme here)
//  - adds the blog routes, unless the zine has its own file for that route in src/pages/
//  - adds the events calendar and /events.ics when the zine sets `events`
//  - adds Google Analytics, behind a cookie consent banner unless turned off (`googleAnalytics`)
//  - opens links to other sites in a new tab (posts, pages, snippets)
//  - writes /sitemap.xml after `astro build` (and points the built robots.txt at it), unless `indexable: false`
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runSync } from './sync/sync.mjs';
import { writeSitemap } from './lib/sitemap.mjs';
import { addExternalLinks } from './lib/external-links.mjs';

const CORE = path.dirname(fileURLToPath(import.meta.url));

/** @param {import('./lib/types').SiteConfig} site */
export default function zine(site) {
  checkGoogleAnalytics(site.googleAnalytics);
  /** Set in astro:config:setup, used once the build is done. */
  let built = { siteUrl: site.url, base: '/', keepOtherSitemaps: false };

  return {
    name: 'zine-cms',
    hooks: {
      'astro:config:setup': ({ config, command, injectRoute, updateConfig, logger }) => {
        built = {
          siteUrl: config.site ?? site.url,
          base: config.base ?? '/',
          // A zine set up before zine-cms made its own sitemap may still run @astrojs/sitemap; both can coexist.
          keepOtherSitemaps: config.integrations.some((i) => i.name === '@astrojs/sitemap'),
        };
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

        addExternalLinks(config, updateConfig, config.site ?? site.url, site.lang);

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

      'astro:build:done': ({ dir, logger }) => {
        if (site.indexable === false) {
          logger.info('No sitemap.xml: the zine has `indexable: false`.');
          return;
        }
        const r = writeSitemap({ outDir: fileURLToPath(dir), ...built });
        if (r.written) logger.info(`sitemap.xml: ${r.count} page${r.count === 1 ? '' : 's'}`);
        else logger.warn(`No sitemap.xml: ${r.reason}.`);
      },
    },
  };
}

/** A zine with Google Analytics and the consent banner must write the banner's text itself. */
function checkGoogleAnalytics(ga) {
  if (!ga?.id?.trim() || ga.consent === false) return;
  const missing = ['message', 'accept', 'decline', 'settings'].filter((k) => !ga.banner?.[k]?.trim?.());
  if (missing.length)
    throw new Error(
      `zine-cms: googleAnalytics has a consent banner but no ${missing.map((k) => `banner.${k}`).join(', ')}. ` +
        'Write the banner text in src/zine.config.mjs (see docs/configuration.md#google-analytics), or set consent: false.',
    );
}

function hasOwnPage(root, pattern) {
  const p = path.join(root, 'src', 'pages', pattern === '/' ? 'index' : pattern.slice(1));
  const exts = ['.astro', '.ts', '.js', '.md', '.mdx'];
  return exts.some((e) => fs.existsSync(p + e) || fs.existsSync(path.join(p, 'index' + e)));
}
