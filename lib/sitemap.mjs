// Writes /sitemap.xml after `astro build`, from the HTML pages actually built.
// Every page is listed except:
//  - error pages (404.html, 500.html)
//  - pages with a robots meta containing "noindex" (fragments, `noindex` pages, the whole zine when `indexable: false`)
//  - pages marked <meta name="zine-sitemap" content="exclude"> (scheduled entries; ZineLayout's `sitemap={false}`)
// It also makes sure the built robots.txt points to the sitemap. The zine's public/robots.txt is never changed.
import fs from 'node:fs';
import path from 'node:path';

const SITEMAP = 'sitemap.xml';
const ERROR_PAGES = new Set(['404.html', '500.html']);

/**
 * @param {object} o
 * @param {string} o.outDir        built site folder (dist/)
 * @param {string} o.siteUrl       public address, e.g. https://my-zine.example
 * @param {string} [o.base]        Astro `base`, default '/'
 * @param {boolean} [o.keepOtherSitemaps] true when another sitemap integration (e.g. @astrojs/sitemap) also runs
 * @returns {{ written: boolean, count: number, reason?: string }}
 */
export function writeSitemap({ outDir, siteUrl, base = '/', keepOtherSitemaps = false }) {
  if (!siteUrl) return { written: false, count: 0, reason: 'no `url` set in src/zine.config.mjs' };
  if (fs.existsSync(path.join(outDir, SITEMAP)))
    return { written: false, count: 0, reason: `the zine builds its own /${SITEMAP}` };

  const prefix = ('/' + base.replace(/^\/+|\/+$/g, '')).replace(/^\/$/, '');
  const urls = [];
  for (const file of htmlFiles(outDir)) {
    const rel = path.relative(outDir, file).split(path.sep).join('/');
    if (ERROR_PAGES.has(rel)) continue;
    if (excluded(fs.readFileSync(file, 'utf8'))) continue;
    const pathname = rel === 'index.html'
      ? '/'
      : rel.endsWith('/index.html')
        ? '/' + rel.slice(0, -'index.html'.length)
        : '/' + rel.slice(0, -'.html'.length);
    urls.push(new URL(prefix + pathname, siteUrl).href);
  }
  if (!urls.length) return { written: false, count: 0, reason: 'no indexable pages were built' };
  urls.sort();

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => `  <url><loc>${escapeXml(u)}</loc></url>\n`).join('') +
    '</urlset>\n';
  fs.writeFileSync(path.join(outDir, SITEMAP), xml);

  pointRobotsAtSitemap(outDir, new URL(prefix + '/' + SITEMAP, siteUrl).href, keepOtherSitemaps);
  return { written: true, count: urls.length };
}

/** Does this page opt out of the sitemap? */
function excluded(html) {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const name = attr(tag, 'name')?.toLowerCase();
    const content = attr(tag, 'content')?.toLowerCase() ?? '';
    if (name === 'robots' && content.includes('noindex')) return true;
    if (name === 'zine-sitemap' && content === 'exclude') return true;
  }
  return false;
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? (m[1] ?? m[2] ?? m[3]) : undefined;
}

function* htmlFiles(dir) {
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) yield* htmlFiles(p);
    else if (d.isFile() && d.name.endsWith('.html')) yield p;
  }
}

function escapeXml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

/**
 * Adds `Sitemap: <url>` to the built robots.txt (creating a basic one if the zine has none).
 * Drops a leftover `Sitemap:` line for @astrojs/sitemap's index when that integration no longer runs.
 */
function pointRobotsAtSitemap(outDir, sitemapUrl, keepOtherSitemaps) {
  const file = path.join(outDir, 'robots.txt');
  const exists = fs.existsSync(file);
  let lines = exists ? fs.readFileSync(file, 'utf8').split(/\r?\n/) : ['User-agent: *', 'Disallow: /fragment/'];
  const isSitemapLine = (l) => /^\s*sitemap\s*:/i.test(l);
  const target = (l) => l.replace(/^\s*sitemap\s*:\s*/i, '').trim();

  if (!keepOtherSitemaps) lines = lines.filter((l) => !(isSitemapLine(l) && /\/sitemap-index\.xml$/.test(target(l))));
  if (!lines.some((l) => isSitemapLine(l) && target(l) === sitemapUrl)) {
    while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
    if (lines.length && !isSitemapLine(lines[lines.length - 1])) lines.push('');
    lines.push(`Sitemap: ${sitemapUrl}`);
  }
  fs.writeFileSync(file, lines.join('\n') + '\n');
}
