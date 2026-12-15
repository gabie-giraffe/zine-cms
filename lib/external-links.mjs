// Links to other sites open in a new tab.
//
// Applies to links in rendered markdown and MDX (posts, pages, snippets): [text](https://…) and bare URLs.
// A link is external when it starts with http(s):// or // and its host isn't the zine's own (`site.url`).
// [[wikilinks]] and relative links are untouched. Raw HTML <a> tags in a note are left exactly as written.
// Adds target="_blank" and rel="noopener" (merged with any existing rel); a link with a `target` keeps it.
// Also adds class="external-link" (styles/entry.css draws a small "opens in a new tab" icon after it) and
// a visually hidden "(opens in a new tab)" in the zine's language, for screen readers.

const NEW_TAB = {
  en: 'opens in a new tab',
  fr: 's’ouvre dans un nouvel onglet',
  es: 'se abre en una pestaña nueva',
};
const hint = (lang) => ` (${NEW_TAB[String(lang ?? 'en').toLowerCase().split('-')[0]] ?? NEW_TAB.en})`;
const hintNode = (lang) => ({
  type: 'element',
  tagName: 'span',
  properties: { className: ['visually-hidden'] },
  children: [{ type: 'text', value: hint(lang) }],
});
const classWith = (c) => [...(Array.isArray(c) ? c : typeof c === 'string' ? c.split(/\s+/) : []), 'external-link'].filter(Boolean);

function externalTest(siteUrl) {
  let ownHost = null;
  try {
    ownHost = siteUrl ? new URL(siteUrl).host.toLowerCase() : null;
  } catch {}
  return (href) => {
    if (typeof href !== 'string' || !/^(https?:)?\/\//i.test(href)) return false;
    try {
      const host = new URL(href, 'https://placeholder.invalid').host.toLowerCase();
      return !ownHost || host !== ownHost;
    } catch {
      return false;
    }
  };
}

function relWith(rel) {
  const list = Array.isArray(rel) ? [...rel] : typeof rel === 'string' ? rel.split(/\s+/) : [];
  if (!list.includes('noopener')) list.push('noopener');
  return list.filter(Boolean);
}

/** Sätteri hast plugin (Astro's default Markdown processor). */
export function satteriExternalLinks(siteUrl, lang) {
  const isExternal = externalTest(siteUrl);
  return {
    name: 'zine-external-links',
    element: {
      filter: ['a'],
      visit(node, ctx) {
        const p = node.properties ?? {};
        if (!isExternal(p.href) || p.target != null) return;
        ctx.setProperty(node, 'target', '_blank');
        ctx.setProperty(node, 'rel', relWith(p.rel));
        ctx.setProperty(node, 'className', classWith(p.className));
        ctx.appendChild(node, hintNode(lang));
      },
    },
  };
}

/** rehype plugin, for zines that switched to the unified processor (@astrojs/markdown-remark). */
export function rehypeExternalLinks({ siteUrl, lang } = {}) {
  const isExternal = externalTest(siteUrl);
  const visit = (node) => {
    if (node.type === 'element' && node.tagName === 'a') {
      const p = (node.properties ??= {});
      if (isExternal(p.href) && p.target == null) {
        p.target = '_blank';
        p.rel = relWith(p.rel);
        p.className = classWith(p.className);
        (node.children ??= []).push(hintNode(lang));
        return; // don't revisit the hint
      }
    }
    if (node.children) for (const c of node.children) visit(c);
  };
  return (tree) => visit(tree);
}

/** Adds the right plugin to an Astro config's markdown processor. */
export function addExternalLinks(config, updateConfig, siteUrl, lang) {
  const proc = config.markdown?.processor;
  if (!proc || proc.name === 'satteri') {
    if (proc?.options) (proc.options.hastPlugins ??= []).push(satteriExternalLinks(siteUrl, lang));
  } else {
    updateConfig({ markdown: { rehypePlugins: [[rehypeExternalLinks, { siteUrl, lang }]] } });
  }
}
