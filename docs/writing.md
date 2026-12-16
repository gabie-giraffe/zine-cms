# Writing content

All of a zine's writing lives in `content/`, in version control. Draft wherever you like (e.g. Obsidian), then copy the finished note in.

```
content/
  Posts/          timeline entries
  Gallery/        art pieces (only shown if the zine has `gallery: true`)
  Pages/          standalone pages: About, Content usage, Privacy…
  Snippets/       reusable text, pasted in wherever a note embeds it with ![[Name]]
  Attachments/    images, audio, video and PDFs that notes embed
```

Files can be `.md` or `.mdx`. Files and folders whose names start with `.` are ignored.

## Organizing with subfolders

Subfolders are for you, not your visitors. Organize posts however you like, for example by year and month:

```
content/Posts/
  2026/
    11/
      2026-11-12 171846 Differentiation.md
      2026-11-20 Triceratops.md
    12/
      2026-12-07 Today is the Day.md
```

Visitors still see one timeline, newest first. Folder names never appear in addresses: a post's address comes from its title (or `slug:`), not its location. Moving a file to another folder doesn't change its URL. Subfolders work the same way in `Gallery/`, `Pages/` and `Attachments/`.

## File names, titles and dates

You can start a file name with a date, and optionally a time. This keeps files sorted and easy to find:

| File name | Title shown | `published-on` if not set |
|---|---|---|
| `2026-11-20 Triceratops.md` | Triceratops | 2026-11-20 |
| `2026-11-12 171846 Differentiation.md` | Differentiation | 2026-11-12 17:18:46 |
| `202611031709_other post.md` | other post | 2026-11-03 17:09 |
| `2026-11-20T17:18 Notes.md` | Notes | 2026-11-20 17:18 |
| `Kiln day.md` | Kiln day | file's modification date (with a warning) |

**The timestamp is never used as part of the title.** To choose the title yourself, set it in the frontmatter:

```yaml
---
title: On differentiation
---
```

The rules, in order:

- **Title:** `title:` from the frontmatter if set; otherwise the file name without its leading timestamp.
- **Date:** `published-on:` from the frontmatter if set; otherwise the timestamp in the file name; otherwise the file's modification date.
- **Address (slug):** `slug:` if set; otherwise made from the title (posts and gallery items) or the file name without timestamp (pages, so `about.md` stays `/about/`).

  For example, `title: On differentiation` gives `/entry/on-differentiation/`.

  When two posts end up with the same address, e.g. two called "Weekly update", the later one gets its date added: `/entry/2026-12-01-weekly-update/`. Set `slug:` to pin an address that must never change.

## Publishing

Every note in `content/` is published unless its frontmatter says:

- `publish: false`: kept in the repo, never published
- `draft: true`: shown in `npm run dev` only, marked "draft"

The zine's `forbidTags` setting is a safety net: if any note carries one of those tags, the sync stops and publishes nothing.

## Scheduling posts

Give a post a `published-on` date in the future and it stays off the timeline until then:

```yaml
---
title: Glaze tests, round two
published-on: 2027-01-15T09:00   # or just a date: 2027-01-15 (midnight)
---
```

Until that date and time, in the zine's time zone (`timeZone` in `src/zine.config.mjs`; see [wall-clock time](frontmatter.md#wall-clock-time)):

| | Scheduled post |
|---|---|
| Timeline (and its filters and search) | not shown |
| RSS feed | not included |
| "Related" lists on other entries | not included |
| Its own page, `/entry/<slug>/` | built, marked "scheduled" |
| Index (`/archive/`) | listed, marked "scheduled" |
| Calendar, if it's an event | shown |

The site is static, so the build only knows its own date. The timeline also checks the visitor's clock: once a post's date arrives, it appears at the top of the timeline, and its "scheduled" marks disappear, with no rebuild needed. The RSS feed, and pages viewed without JavaScript, catch up at the next build. To make that automatic, rebuild the site daily, e.g. by adding a `schedule:` trigger to your release workflow.

A scheduled post isn't secret: anyone can open its address or find it in the index. To keep a post out of the site entirely, use `publish: false`.

## Obsidian syntax

| In a note | On the site |
|---|---|
| `![[photo.jpg]]` | image |
| `![[photo.jpg\|A caption]]` | image with alt text |
| `![[memo.m4a]]` (mp3, m4a, ogg, wav, flac) | audio player |
| `![[clip.mp4]]` (mp4, webm, mov) | video player |
| `![[document.pdf]]` | link to the file |
| `![](https://www.youtube.com/watch?v=…)` | YouTube embed (privacy-enhanced mode) |
| `![](https://vimeo.com/…)` | Vimeo embed |
| `![](https://open.spotify.com/track/…)` | Spotify player |
| `[[Other note]]` | link to that entry, showing its title |
| `[[Other note\|custom text]]` | link with your text |
| `[[Other note#Heading]]` | link to a heading in that entry |
| `==highlighted==` | highlighted text |
| `> [!note] Title` | blockquote with a bold title |
| `%%private comment%%` | removed |
| `![[Get involved]]` (a note in `content/Snippets/`) | that snippet's text, pasted in. See [Reusable snippets](#reusable-snippets) |
| `![[Some other note]]` (embedding any other note) | removed, with a warning |

Regular markdown works too: `![alt](Attachments/photo.jpg)`, `[text](Other%20note.md)`, tables, code blocks, footnotes. Raw HTML is allowed.

Links to other sites (`[text](https://…)` and bare URLs) open in a new tab, marked with a small ↗ icon (and "opens in a new tab" for screen readers, in the zine's `lang`). Links within the zine, including `[[wikilinks]]`, open in the same tab. A raw HTML `<a>` tag is left exactly as you wrote it, so use one to choose differently for a single link, e.g. `<a href="https://…">text</a>` opens in the same tab.

## Reusable snippets

Text you want in several places, like a sign-up blurb or a "Get involved" section, can live in one note in `content/Snippets/`. Embed it anywhere with Obsidian's note embed:

```markdown
<!-- content/Posts/2027/01/2027-01-10 February dojo.md -->
…the rest of the post…

![[Get involved]]
```

```markdown
<!-- content/Snippets/Get involved.md -->
## Get involved

Want to help make the dojos happen? …
```

- The sync pastes the snippet's text in place of the embed, so editing the snippet updates every post and page that uses it, at the next build (or right away in `npm run dev`). Obsidian shows the embed too.
- Snippets are never published on their own. Their frontmatter is ignored, apart from `title:` and `aliases:` (extra names to embed them by), `publish: false` (embeds then stay empty) and `tags:` (checked against `forbidTags`).
- Links, images and callouts inside a snippet work as in any note. Links resolve as if they were written in the embedding note.
- A snippet can embed another snippet. One that ends up embedding itself is left out, with a warning.
- Embedding a heading or block of a snippet (`![[Get involved#Roles]]`) pastes the whole snippet.

## Links between notes

`[[…]]` links are matched, in order, against:

1. the exact file name (with its timestamp), or an `aliases:` entry
2. the file name without its timestamp, or the title

If a name matches several notes (e.g. `[[Weekly update]]`), the sync warns you and leaves the text unlinked. Use the full file name instead.

A link to a note that isn't in `content/` becomes plain text, so private note names are never turned into links.

## Media

Embedded files must be somewhere inside `content/`. Put them in `content/Attachments/` (subfolders are fine). They're found by file name, wherever the note is. Only files that a published note actually uses are copied to the site, into `public/media/<entry-slug>/`.

Keep files under 25 MB; many hosts reject bigger ones. For long videos, use YouTube or Vimeo embeds.

## Copies, not symlinks

Git stores a symlink as the path it points to, not the file. A host can't follow that path, and it reveals where the file lives on your computer. The sync warns when `content/` contains symlinks to absolute paths.

## Custom components (MDX)

For a one-off interactive or custom-designed entry, write it as `.mdx` and import an Astro component from your zine's `src/components/`:

```mdx
---
title: An unusual entry
---
import Collage from '../../../src/components/Collage.astro';

<Collage />
```

Relative import paths are resolved from `.zine/content/entries/`, which is three levels below the zine folder.

## Helper scripts

Run these from the zine folder. Both use `sharp`, which Astro installs, so run `npm install` first.

```bash
# Re-save a photo without its metadata (GPS location, camera), upright, at most 2000px wide
node core/scripts/clean-image.mjs ~/Pictures/IMG_1234.jpg "content/Attachments/2026/12/kiln.jpg"

# Render an SVG (e.g. a drawn thumbnail) to PNG, 1200px wide by default
node core/scripts/svg-to-png.mjs "content/Attachments/2026/12/thumbnail.svg" "content/Attachments/2026/12/thumbnail.png"
```

A good `thumbnail` image is 1200 × 630 (1.91 : 1): that's what social sites show in link previews.

For pictures readers see at the top or bottom of a post, use `hero:` and `footer-image:` (see [Hero and footer images](frontmatter.md#hero-and-footer-images)). Around 2000px wide keeps them sharp across a wide screen; `clean-image.mjs` above resizes to that.
