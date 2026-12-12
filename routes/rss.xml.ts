import rss from '@astrojs/rss';
import { excerpt, getEntries } from '../lib/entries';
import site from '@zine/site/zine.config.mjs';

export async function GET() {
  const entries = await getEntries();
  return rss({
    title: site.name,
    description: site.tagline ?? '',
    site: site.url,
    items: entries.map((e) => ({
      title: e.data.title,
      pubDate: e.data.publishedOn,
      description: excerpt(e, 300),
      link: `/entry/${e.id}/`,
      categories: e.data.tags,
    })),
  });
}
