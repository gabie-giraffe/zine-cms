/**
 * content/ → .zine/content + public/media
 *
 * Runs automatically on `astro dev` (and on every change) and `astro build`.
 * Preview without writing: `npm run sync -- --dry`
 *
 *   content/
 *     Posts/        → timeline entries
 *     Gallery/      → art gallery items (if the zine has `gallery: true`)
 *     Pages/        → About, policies, etc.
 *     Attachments/  → images, audio, video the notes embed (any subfolder of content/ works)
 *     Snippets/     → reusable bits of text: `![[Snippet name]]` in any note pastes its body in (never published on its own)
 *
 * Obsidian-style notes work as-is: ![[embeds]], [[wikilinks]], callouts, %%comments%%.
 * Every note is published unless its frontmatter says `publish: false`.
 * Media is copied only when a note embeds it, and only from inside content/.
 * Links to notes that aren't in content/ become plain text.
 * Only known frontmatter keys are kept, so vault fields like `related` or `ingested` stay out.
 * A post's `event:` is normalized to { start, end?, where? } with dates and times kept exactly as written.
 */
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

const SECTIONS = [
  { dir: 'Posts', out: 'entries', url: (s) => `/entry/${s}/`, keys: ['title', 'updated', 'tags', 'summary', 'layout', 'theme', 'thumbnail', 'hero', 'footer-image', 'draft', 'noindex', 'unlisted', 'event'] },
  { dir: 'Gallery', out: 'gallery', url: (s) => `/gallery/#${s}`, keys: ['title', 'image', 'alt', 'medium', 'description', 'tags'] },
  { dir: 'Pages', out: 'pages', url: (s) => `/${s}/`, keys: ['title', 'description', 'order', 'footer', 'layout', 'theme', 'thumbnail', 'hero', 'footer-image', 'unlisted'] },
];
const IMG = /\.(png|jpe?g|gif|webp|avif|svg)$/i;
const AUD = /\.(mp3|m4a|ogg|wav|flac)$/i;
const VID = /\.(mp4|webm|mov)$/i;
const MEDIA = /\.(png|jpe?g|gif|webp|avif|svg|mp3|m4a|ogg|wav|flac|mp4|webm|mov|pdf)$/i;

/**
 * @param {{ root: string, contentDir?: string, forbidTags?: string[], maxMediaMb?: number, dry?: boolean }} opts
 * @returns {{ summary: string, warnings: string[], files: string[] }}
 */
export function runSync({ root, contentDir = 'content', forbidTags = [], maxMediaMb = 25, dry = false }) {
  const SRC = path.resolve(root, contentDir);
  const OUT = path.join(root, '.zine', 'content');
  const MEDIA_OUT = path.join(root, 'public', 'media');
  const FORBID = forbidTags.map((t) => t.toLowerCase().replace(/^#/, ''));
  const warnings = [];
  const warn = (m) => warnings.includes(m) || warnings.push(m);
  const symlinks = new Set();
  const rel = (p) => path.relative(SRC, p);

  if (!fs.existsSync(SRC)) fs.mkdirSync(SRC, { recursive: true });

  // ---------- snippets: reusable text, pasted in wherever a note embeds it ----------
  // content/Snippets/Get involved.md → `![[Get involved]]` (by file name, `title:` or `aliases:`, any letter case).
  const snippets = new Map();
  const snippetDir = path.join(SRC, 'Snippets');
  if (fs.existsSync(snippetDir)) {
    for (const file of walk(snippetDir)) {
      if (!/\.(md|mdx)$/i.test(file)) continue;
      const { data, body } = parseFrontmatter(fs.readFileSync(file, 'utf8'), file);
      if (data.publish === false) continue;
      const bad = normTags(data.tags).filter((t) => FORBID.includes(t));
      if (bad.length) throw new Error(`${rel(file)} is tagged ${bad.map((t) => '#' + t).join(', ')}, which this zine forbids. Nothing was synced.`);
      const snip = { file, body: body.trim() };
      const name = path.basename(file).replace(/\.(md|mdx)$/i, '');
      for (const k of [name, data.title, ...[].concat(data.aliases || [])]) if (k) snippets.set(String(k).trim().toLowerCase(), snip);
    }
  }
  // Replace `![[Snippet]]` embeds with the snippet's text, before any other processing, so links, media and
  // callouts inside snippets work as in any note. Snippets can embed other snippets (a loop is reported and cut).
  const inlineSnippets = (text, file, chain = []) =>
    outsideCode(text, (t) =>
      t.replace(/!\[\[([^\]|#^]+)(?:[#^][^\]|]*)?(?:\|[^\]]*)?\]\]/g, (m, target) => {
        const snip = snippets.get(target.trim().toLowerCase());
        if (!snip || MEDIA.test(target.trim())) return m; // media and other notes: handled later
        if (chain.includes(snip.file)) {
          warn(`${rel(file)}: snippet ![[${target.trim()}]] embeds itself (through ${chain.map(rel).join(' → ')}); left out`);
          return '';
        }
        return inlineSnippets(snip.body, snip.file, [...chain, snip.file]);
      }),
    );

  // ---------- collect notes ----------
  const notes = [];
  for (const sec of SECTIONS) {
    const dir = path.join(SRC, sec.dir);
    if (!fs.existsSync(dir)) continue;
    for (const file of walk(dir)) {
      if (!/\.(md|mdx)$/i.test(file)) continue;
      const { data, body } = parseFrontmatter(fs.readFileSync(file, 'utf8'), file);
      if (data.publish === false) continue;
      const name = path.basename(file).replace(/\.(md|mdx)$/i, '');
      const stamp = parseStamp(name); // "2026-11-12 171846 Differentiation" → date/time + "Differentiation"
      const plainName = stamp?.rest || name;
      const title = data.title ? String(data.title) : plainName;
      // Posts and gallery items get their address from the title; pages from the file name (so /about/ stays /about/).
      const slugSource = data.slug ? String(data.slug) : sec.dir === 'Pages' ? plainName : title;
      const slug = slugify(slugSource);
      // When the post goes live: `published-on, else the file name's timestamp.
      const publishedOn = data['published-on'] ?? stamp?.created;
      // `cover` was renamed `thumbnail` (v1.3): still read, with a warning, so link previews don't vanish.
      if (data.cover !== undefined && data.thumbnail === undefined && sec.dir !== 'Gallery') {
        data.thumbnail = data.cover;
        warn(`${rel(file)}: \`cover\` is now called \`thumbnail\`; rename it (read as \`thumbnail\` for now)`);
      }
      const tags = normTags(data.tags);
      const bad = tags.filter((t) => FORBID.includes(t));
      if (bad.length) throw new Error(`${rel(file)} is tagged ${bad.map((t) => '#' + t).join(', ')}, which this zine forbids. Nothing was synced.`);
      notes.push({ sec, file, name, plainName, title, slug, explicitSlug: !!data.slug, publishedOn, data: { ...data, tags }, body, ext: path.extname(file).toLowerCase() });
    }
  }

  // Two posts with the same title (e.g. "Weekly update"): prefix the later ones' addresses with their date.
  const seen = new Map();
  for (const n of notes) {
    const k = () => `${n.sec.dir}/${n.slug}`;
    if (seen.has(k()) && !n.explicitSlug && n.publishedOn) n.slug = `${isoDay(n.publishedOn)}-${n.slug}`;
    if (seen.has(k())) throw new Error(`Two notes map to the same address "${n.slug}": ${rel(seen.get(k()))} and ${rel(n.file)}. Give one a \`slug:\`.`);
    seen.set(k(), n.file);
  }

  // [[link]] targets: exact file names first, then titles / names without timestamp (unless ambiguous).
  const linkMap = new Map();
  const ambiguous = new Set();
  for (const n of notes) {
    const target = { url: n.sec.url(n.slug), title: n.title };
    linkMap.set(n.name.toLowerCase(), target);
    for (const a of [].concat(n.data.aliases || [])) linkMap.set(String(a).toLowerCase(), target);
  }
  const loose = new Map();
  for (const n of notes)
    for (const k of new Set([n.plainName.toLowerCase(), n.title.toLowerCase()])) {
      if (linkMap.has(k)) continue;
      if (loose.has(k) && loose.get(k).url !== n.sec.url(n.slug)) ambiguous.add(k);
      else loose.set(k, { url: n.sec.url(n.slug), title: n.title });
    }
  for (const [k, v] of loose) if (!ambiguous.has(k)) linkMap.set(k, v);

  const attachments = new Map();
  for (const f of walk(SRC)) {
    if (!MEDIA.test(f)) continue;
    const k = path.basename(f).toLowerCase();
    if (!attachments.has(k)) attachments.set(k, []);
    attachments.get(k).push(f);
  }

  // ---------- transform ----------
  const media = new Map(); // source path → public URL
  const outputs = new Map(); // absolute output path → text
  for (const n of notes) {
    const ctx = { note: n };
    let body = inlineSnippets(n.body, n.file, [n.file]).replace(/%%[\s\S]*?%%/g, '');
    body = outsideCode(body, (t) => t.replace(/==(?=\S)([^=\n]+?)(?<=\S)==/g, '<mark>$1</mark>')); // ==highlight==
    body = body.replace(/^>\s*\[!(\w+)\][+-]?\s*(.*)$/gm, (m, type, title) => `> **${title || type[0].toUpperCase() + type.slice(1)}**\n>`);
    body = body.replace(/!\[\[([^\]|#^]+)(?:[#^][^\]|]*)?(?:\|([^\]]*))?\]\]/g, (m, target, alt) => embed(ctx, target.trim(), alt?.trim()));
    body = body.replace(/!\[([^\]]*)\]\((?!https?:|\/|data:)([^)\s]+)(?:\s+"[^"]*")?\)/g, (m, alt, target) => embed(ctx, decodeURI(target), alt));
    body = body.replace(/!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/g, (m, url) => {
      const html = externalEmbed(url);
      return html ? `\n\n${html}\n\n` : m;
    });
    body = body.replace(/\[\[([^\]|#^]+)((?:[#^][^\]|]*))?(?:\|([^\]]*))?\]\]/g, (m, target, anchor, text) => {
      const key = target.trim().toLowerCase();
      const hit = linkMap.get(key);
      const label = text?.trim() || hit?.title || target.trim();
      if (!hit) {
        warn(
          ambiguous.has(key)
            ? `${rel(n.file)}: [[${target.trim()}]] matches several notes; link with the full file name instead. Left as plain text.`
            : `${rel(n.file)}: [[${target.trim()}]] isn't in content/, so it became plain text "${label}"`,
        );
        return label;
      }
      const hash = anchor?.startsWith('#') ? '#' + slugify(anchor.slice(1)) : '';
      return `[${label}](${hit.url}${hash})`;
    });
    body = body.replace(/(?<!!)\[([^\]]*)\]\((?!https?:|\/|#|mailto:)([^)\s]+)\)/g, (m, text, target) => {
      const t = decodeURI(target);
      if (/\.(md|mdx)$/i.test(t)) {
        const hit = linkMap.get(path.basename(t).replace(/\.(md|mdx)$/i, '').toLowerCase());
        return hit ? `[${text}](${hit.url})` : text;
      }
      const url = MEDIA.test(t) ? copyMedia(ctx, t) : null;
      return url ? `[${text}](${url})` : text;
    });

    const fm = {};
    for (const k of n.sec.keys) {
      if (n.data[k] === undefined || n.data[k] === null || n.data[k] === '') continue;
      fm[k] = resolveFmMedia(ctx, n.data[k]);
    }
    if (fm['footer-image'] !== undefined) {
      fm.footerImage = fm['footer-image'];
      delete fm['footer-image'];
    }
    fm.title = n.title;
    if (n.publishedOn && n.sec.dir !== 'Pages') fm.publishedOn = n.publishedOn;
    for (const k of ['publishedOn', 'updated']) if (fm[k]) fm[k] = asWrittenDate(fm[k]);
    if (fm.event !== undefined) {
      const ev = normEvent(fm.event);
      if (typeof ev === 'string') {
        warn(`${rel(n.file)}: ${ev} The post was published without its event.`);
        delete fm.event;
      } else fm.event = ev;
    }
    if (n.sec.dir !== 'Pages' && !fm.publishedOn) {
      fm.publishedOn = fs.statSync(n.file).mtime.toISOString().slice(0, 10);
      warn(`${rel(n.file)}: no \`published-on\` date, used the file date ${fm.publishedOn}`);
    }
    if (n.sec.dir === 'Gallery') {
      if (!fm.image) {
        const first = body.match(/(?:src="|\]\()(\/media\/[^")]+\.(?:png|jpe?g|gif|webp|avif|svg))/i);
        if (!first) {
          warn(`${rel(n.file)}: gallery item has no image, skipped`);
          continue;
        }
        fm.image = first[1];
      }
      body = body.replace(new RegExp(`!\\[[^\\]]*\\]\\(${escapeRe(fm.image)}\\)\\s*`), '');
    }
    outputs.set(path.join(OUT, n.sec.out, n.slug + n.ext), `---\n${YAML.stringify(fm).trim()}\n---\n\n${body.trim()}\n`);
  }

  const counts = Object.fromEntries(SECTIONS.map((s) => [s.dir, notes.filter((n) => n.sec === s).length]));
  if (symlinks.size)
    warn(`${symlinks.size} symlink(s) in content/ point to absolute paths. Git stores the path, not the note, and a host can't follow it: commit copies instead.`);
  const summary = `content/: ${counts.Posts} posts, ${counts.Gallery} gallery items, ${counts.Pages} pages, ${media.size} media files`;

  const mediaOut = new Map([...media].map(([src, url]) => [path.join(root, 'public', url), src]));
  if (dry) return { summary, warnings, files: [...outputs.keys(), ...mediaOut.keys()].map((p) => path.relative(root, p)) };

  // ---------- write only what changed; remove what's gone ----------
  for (const s of SECTIONS) fs.mkdirSync(path.join(OUT, s.out), { recursive: true });
  for (const [p, text] of outputs) {
    if (fs.existsSync(p) && fs.readFileSync(p, 'utf8') === text) continue;
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text);
  }
  for (const [dest, src] of mediaOut) {
    const fresh = fs.existsSync(dest) && fs.statSync(dest).size === fs.statSync(src).size && fs.statSync(dest).mtimeMs >= fs.statSync(src).mtimeMs;
    if (!fresh) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(src, dest);
    }
    fs.chmodSync(dest, 0o644); // readable by the web server, whatever the source's permissions were
  }
  prune(OUT, new Set(outputs.keys()));
  for (const s of SECTIONS) fs.mkdirSync(path.join(OUT, s.out), { recursive: true }); // keep empty collections valid
  if (fs.existsSync(MEDIA_OUT)) prune(MEDIA_OUT, new Set(mediaOut.keys()));

  return { summary, warnings, files: [...outputs.keys()].map((p) => path.relative(root, p)) };

  // ---------- helpers (closures) ----------
  function embed(ctx, target, alt) {
    if (!MEDIA.test(target)) {
      warn(`${rel(ctx.note.file)}: note embed ![[${target}]] removed (only notes in content/Snippets can be embedded)`);
      return '';
    }
    const url = copyMedia(ctx, target);
    if (!url) return '';
    const label = alt && !/^\d+(x\d+)?$/.test(alt) ? alt : '';
    if (IMG.test(target)) return `![${label}](${encodeURI(url)})`;
    if (AUD.test(target)) return `\n\n<audio controls preload="none" src="${url}"></audio>\n\n`;
    if (VID.test(target)) return `\n\n<video controls preload="metadata" playsinline src="${url}"></video>\n\n`;
    return `[${label || path.basename(target)}](${encodeURI(url)})`;
  }

  function copyMedia(ctx, target) {
    const src = findAttachment(ctx.note.file, target);
    if (!src) {
      warn(`${rel(ctx.note.file)}: can't find "${target}" in content/ (copy it into content/Attachments/)`);
      return null;
    }
    if (media.has(src)) return media.get(src);
    const mb = fs.statSync(src).size / 1e6;
    if (mb > maxMediaMb) warn(`${rel(src)} is ${mb.toFixed(0)} MB; hosts may reject files over ${maxMediaMb} MB. Consider YouTube/Vimeo or compressing it.`);
    const base = slugify(path.basename(src).replace(/\.[^.]+$/, '')) + path.extname(src).toLowerCase();
    let url = `/media/${ctx.note.slug}/${base}`;
    const used = new Set(media.values());
    for (let i = 2; used.has(url); i++) url = `/media/${ctx.note.slug}/${i}-${base}`;
    media.set(src, url);
    return url;
  }

  function findAttachment(noteFile, target) {
    for (const c of [path.resolve(path.dirname(noteFile), target), path.resolve(SRC, target)])
      if (c.startsWith(SRC + path.sep) && fs.existsSync(c) && fs.statSync(c).isFile()) return c;
    const hits = attachments.get(path.basename(target).toLowerCase()) || [];
    if (hits.length > 1) warn(`"${target}" matches ${hits.length} files; using ${rel(hits[0])}`);
    return hits[0] || null;
  }

  function resolveFmMedia(ctx, v) {
    if (typeof v === 'string') {
      const m = v.match(/^!?\[\[([^\]|]+)(?:\|[^\]]*)?\]\]$/);
      if (m && MEDIA.test(m[1])) return copyMedia(ctx, m[1].trim()) ?? v;
      if (m) return m[1];
      if (MEDIA.test(v) && !/^(https?:|\/)/.test(v)) return copyMedia(ctx, v) ?? v;
      return v;
    }
    if (Array.isArray(v)) return v.map((x) => resolveFmMedia(ctx, x));
    if (v && typeof v === 'object' && !(v instanceof Date)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, resolveFmMedia(ctx, x)]));
    return v;
  }

  function parseFrontmatter(raw, file) {
    const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
    if (!m) return { data: {}, body: raw };
    try {
      return { data: YAML.parse(m[1]) || {}, body: raw.slice(m[0].length) };
    } catch (e) {
      warn(`${rel(file)}: frontmatter couldn't be read (${e.message.split('\n')[0]}), skipped`);
      return { data: { publish: false }, body: '' };
    }
  }

  function* walk(dir, seenDirs = new Set()) {
    const real = fs.realpathSync(dir);
    if (seenDirs.has(real)) return;
    seenDirs.add(real);
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      if (d.name.startsWith('.') || d.name === 'node_modules') continue;
      const p = path.join(dir, d.name);
      let isDir = d.isDirectory();
      let isFile = d.isFile();
      if (d.isSymbolicLink()) {
        if (!fs.existsSync(p)) {
          warn(`${rel(p)} is a broken symlink, skipped`);
          continue;
        }
        if (path.isAbsolute(fs.readlinkSync(p))) symlinks.add(rel(p));
        const st = fs.statSync(p);
        isDir = st.isDirectory();
        isFile = st.isFile();
      }
      if (isDir) yield* walk(p, seenDirs);
      else if (isFile) yield p;
    }
  }
}

function prune(dir, keep) {
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) {
      prune(p, keep);
      if (fs.readdirSync(p).length === 0) fs.rmdirSync(p);
    } else if (!keep.has(p)) fs.rmSync(p);
  }
}

function externalEmbed(url) {
  let m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/);
  if (m) return `<div class="embed"><iframe src="https://www.youtube-nocookie.com/embed/${m[1]}" title="YouTube video" loading="lazy" allowfullscreen></iframe></div>`;
  m = url.match(/vimeo\.com\/(\d+)/);
  if (m) return `<div class="embed"><iframe src="https://player.vimeo.com/video/${m[1]}" title="Vimeo video" loading="lazy" allowfullscreen></iframe></div>`;
  m = url.match(/open\.spotify\.com\/(track|album|playlist|episode)\/(\w+)/);
  if (m) return `<iframe src="https://open.spotify.com/embed/${m[1]}/${m[2]}" title="Spotify" loading="lazy" style="width:100%;height:${m[1] === 'track' ? 152 : 352}px;border:0"></iframe>`;
  return null;
}

// A date (and optional time) at the start of a file name:
//   "2026-11-12 171846 Differentiation", "202611031709_other post", "2026-11-20 TDoR", "2026-11-20T17:18 Notes"
// → { created: "2026-11-12T17:18:46Z", rest: "Differentiation" }. Times are kept as written (marked Z so the day never shifts).
function parseStamp(name) {
  const m = name.match(/^(\d{4})-?(\d{2})-?(\d{2})(?:[ T_]?(\d{2}):?(\d{2})(?::?(\d{2}))?)?(?=$|[\s_\-–—.,])[\s_\-–—.,]*(.*)$/);
  if (!m) return null;
  const [, y, mo, d, h, mi, sec, rest] = m;
  if (+mo < 1 || +mo > 12 || +d < 1 || +d > 31 || (h && (+h > 23 || +mi > 59))) return null;
  const date = `${y}-${mo}-${d}`;
  return { created: h ? `${date}T${h}:${mi}:${sec ?? '00'}Z` : date, rest: rest.trim() };
}

// "2026-11-20T17:18" means 17:18 as written, wherever the site is built: mark it Z so the shown day never shifts.
function asWrittenDate(v) {
  if (v instanceof Date) return v.toISOString();
  const s = String(v).trim();
  const m = s.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(:\d{2})?$/);
  return m ? `${m[1]}T${m[2]}${m[3] ?? ':00'}Z` : s;
}

/**
 * `event:` → { start, end?, where? }. Accepts `event: 2027-01-14 18:30` as shorthand for `event: { start: … }`.
 * start: "YYYY-MM-DD" or "YYYY-MM-DDTHH:MM". end: a time ("21:00", same day) or a date/date-time.
 * Times are wall-clock times in the zine's `timeZone`, or the event's own `timeZone`; nothing is converted here.
 * Returns an error message (string) when the value can't be read.
 */
function normEvent(v) {
  const raw = v instanceof Date || typeof v !== 'object' || v === null ? { start: v } : v;
  const at = (x) => {
    if (x === undefined || x === null || x === '') return undefined;
    if (x instanceof Date) return x.toISOString().slice(0, 16).replace(/T00:00$/, '');
    const s = String(x).trim();
    let m = s.match(/^(\d{4}-\d{2}-\d{2})(?:[T ]+(\d{1,2}):(\d{2})(?::\d{2})?)?$/);
    if (m) return m[2] ? `${m[1]}T${m[2].padStart(2, '0')}:${m[3]}` : m[1];
    m = s.match(/^(\d{1,2}):(\d{2})$/);
    if (m) return `T${m[1].padStart(2, '0')}:${m[2]}`;
    return null;
  };
  const start = at(raw.start ?? raw.date);
  if (!start || start.startsWith('T')) return `\`event.start\` must be a date like 2027-01-14 or 2027-01-14 18:30 (got "${raw.start ?? raw.date ?? ''}").`;
  let end = at(raw.end);
  if (end === null) return `\`event.end\` must be a time like 21:00 or a date-time (got "${raw.end}").`;
  if (end?.startsWith('T')) end = start.slice(0, 10) + end;
  if (end && end < start) return `\`event.end\` (${end}) is before \`event.start\` (${start}).`;
  const ev = { start };
  if (end) ev.end = end;
  if (raw.where) ev.where = String(raw.where).trim();
  if (raw.timeZone) {
    const tz = String(raw.timeZone).trim();
    try {
      new Intl.DateTimeFormat('en', { timeZone: tz });
    } catch {
      return `\`event.timeZone\` must be a time zone like America/Montreal (got "${tz}").`;
    }
    ev.timeZone = tz;
  }
  return ev;
}

function isoDay(v) {
  return v instanceof Date ? v.toISOString().slice(0, 10) : String(v).slice(0, 10);
}

// Apply fn only outside fenced and inline code.
function outsideCode(text, fn) {
  return text
    .split(/(```[\s\S]*?```|`[^`\n]+`)/g)
    .map((part, i) => (i % 2 ? part : fn(part)))
    .join('');
}

function normTags(t) {
  return (Array.isArray(t) ? t : t ? String(t).split(',') : []).map((x) => String(x).trim().replace(/^#/, '').toLowerCase()).filter(Boolean);
}

function slugify(s) {
  return s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'untitled';
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
