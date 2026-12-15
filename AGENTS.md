# Instructions for AI agents

This repository is **zine-cms**, the engine for zine-style timeline blogs built on Astro. A zine is a separate repository that contains zine-cms as its `core/` folder (a git submodule) and adds its own content, theme and settings.

**Where you are matters:**
- **In the zine-cms repository itself:** you may be asked to change the engine or to scaffold a new zine. For a new zine, follow this guide.
- **In a zine, where this file is at `core/AGENTS.md`:** don't edit anything under `core/`. Changes there are lost when the submodule updates. Engine changes are made in the zine-cms repository, then pulled into each zine with `git submodule update --remote core`. Use this guide only if the user asks you to create another zine, or to update a zine's core (see "Updating a zine's core" below).

Read before scaffolding: `docs/getting-started.md`, `docs/configuration.md` and `docs/themes.md`. They hold the exact file contents and options this guide refers to.

---

# Scaffolding a new zine

## 1. Interview the user

Ask before creating anything. Group the questions into a few rounds rather than one long list. Offer sensible defaults and examples, and accept "you choose" for anything except the name and the folder. If your tool has a multiple-choice question feature, use it for the questions with options.

### Identity and purpose

1. **Name** of the zine, as visitors will see it.
2. **Purpose and audience:** what it's about, and who it's for (personal, professional, community, adult…).
3. **Tagline:** one short line describing it. Offer to draft one.
4. **Domain:** the public URL, if known. Use `https://<name>.example` as a placeholder otherwise.
5. **Language:** `lang` code (`en`, `fr`, `es`…). For a zine written in French by a woman, use feminine agreement in any text you write as her.
6. **Time zone:** (`timeZone`, e.g. `America/Vancouver`). Future `published-on` dates schedule posts, and they go live at that time there.
7. **Author:** the name in the footer copyright. It's often different from the zine name, or a persona.
8. **Folder and repository:** where to create it, and its folder name. Existing zines use `zine_<name>/` next to `zine-cms/`.
9. **Release name:** a short prefix for `npm run release` bundles, e.g. `sfg` for "Señior Felino Grande". Suggest the initials.

### Structure

9. **Home page:**
   - **(a) The timeline is the home page** (default).
   - **(b) A custom landing page**, with the timeline at e.g. `/blog/` (`timelineBase: '/blog/'`, plus `src/pages/index.astro`). Professional sites usually want (b).
10. **Gallery:** should the zine have an art/photo gallery at `/gallery/`?
11. **Events:** will the zine announce events (meetups, workshops, shows)? If yes, turn on the events calendar (`events` in `src/zine.config.mjs`, see `docs/events.md`): ask for the calendar's label in the nav (event times use the zine's `timeZone` from question 5), and a default place for events without one. Add the calendar to `nav`.
12. **Pages:** which standalone pages it needs. Suggest About, Content usage policy and Privacy as a base. Then add what fits the purpose: Services/FAQ/Disclaimer for a practice, Consent & age policy for adult content, Now, Contact…
13. **Navigation:** which links go in the header, in order.
14. **Custom pages or features** beyond the built-ins (a booking button, a landing page, a newsletter link…).

### Audience and privacy

15. **Adult content?** If yes, the zine gets `adult: true` (age gate and adult rating meta). Ask for the minimum age (`minAge`, default 18; e.g. 19 where that's the age of majority, as in British Columbia). Consider suggesting `indexable: false`.
16. **Search engines:** should it be indexed (`indexable`)?
17. **Must it stay unlinked** from the user's other zines or identities? If yes:
    - leave `social: []` empty
    - never mention their other names, sites or people anywhere in the zine
    - follow "Keeping a zine unlinked" in `docs/deploying.md`: separate git identity and hosting, and either no submodule URL under their main account or a private repo
18. **Forbidden tags:** tags that must never publish, e.g. `private`, or `client` for a practice. These go in `forbidTags`.
19. **Social links** for the footer (`rel="me"`), if the zine may be linked to them.

### Look and feel

20. **Mood:** ask for three to five words for the feel, e.g. "handmade, loud, playful", "calm, warm, trustworthy", "dark, velvety, mysterious".
21. **References:** zines, magazines, sites, album covers or artists whose look they like. Describe the qualities you take from each (palette, texture, typography), and don't copy any one design.
22. **Light, dark, or both?** Should the zine allow only light layouts, only dark ones, or a mix? This decides which layouts the theme offers.
23. **Colour palette:** colours they love or must avoid, or brand colours. Offer two or three palette proposals (background, text, muted, accent) if they have none.
24. **Typography:** the feel of the type. Editorial serif, bold grotesque, typewriter mono, handwritten, elegant didone… Ask whether system fonts are fine or whether they have web fonts (self-hosted in `public/fonts/`).
25. **Logo treatment:** the zine name as plain text, a styled wordmark (e.g. tilted label, italic didone), or an image logo they'll supply.
26. **Post layouts:** how many visual styles a post can choose from, and what they are. Propose three to six named layouts that fit the mood. For example:
    - **editorial:** big serif, drop cap
    - **riso:** paper grain, two inks
    - **neon:** dark with a glow
    - **scrapbook:** taped photos
    - **calm:** soft and spacious
    - **noir, velvet, smoke, ember:** dark variants

    Choose the default layout.
27. **Per-post overrides:** may a single post change its `background`, `text`, `accent` and/or `font`? Allow none or only `accent` to keep the look consistent (e.g. dark-only); allow all for maximum freedom.

Before writing anything, summarise the answers back as a short spec and get the user's OK.

## 2. Create the repository

```bash
mkdir <folder> && cd <folder>
git init
git submodule add https://github.com/<owner>/zine-cms.git core
```

- Use the **HTTPS** URL of zine-cms, so hosts like Cloudflare Pages and Netlify can fetch it.
- Ask the user for the URL if you don't know it.
- For a zine that must stay unlinked, follow the user's answer to question 17 instead: a fork under that zine's account, or a plain copy of zine-cms in `core/` without a submodule.

## 3. Write the zine's files

Use the templates in `docs/getting-started.md` for:
- `package.json`: name it after the folder, and include the `release` script from `docs/deploying.md`.
- `.github/workflows/release.yml`: copy `core/templates/github/workflows/release.yml` unchanged. It builds, publishes a GitHub release and uploads to FTP on every merge to `main` (see "Automatic releases" in `docs/deploying.md`). Ask whether the user wants it; skip it if they host another way.
- `astro.config.ts`: exactly as in the template. Don't add `@astrojs/sitemap`; zine-cms writes the sitemap itself.
- `tsconfig.json`
- `src/content.config.ts`
- `.gitignore`: add `releases/`.
- `public/robots.txt`: without a `Sitemap:` line; the build adds it.

**`src/zine.config.mjs`:** fill in every option from the interview, including `releaseName`, `timelineBase`, `gallery`, `adult`, `minAge`, `indexable`, `forbidTags`, `nav`, `social` and `events`. Options are listed in `docs/configuration.md`.

**`public/favicon.svg`:** a simple SVG in the theme's colours, e.g. the zine's initial or a motif. Don't use the user's other zines' favicons.

**Content folders:** add a `.gitkeep` to each so it's committed.

```
content/Posts/<YYYY>/<MM>/
content/Pages/
content/Attachments/
content/Gallery/           (only if gallery: true)
```

**Pages:** in `content/Pages/`, write the pages chosen in the interview.
- Write each as a clearly marked draft: start the body with `*Draft. …*`.
- Use plain, honest wording, and mark anything you can't know (fees, credentials, emails) as a placeholder.
- Legal-ish pages (content usage, disclaimer, privacy) must say they aren't legal advice and need review.
- Give each page an `order:` so footer links appear in a sensible order.

**Sample post:** one `content/Posts/<YYYY>/<MM>/<YYYY-MM-DD> Welcome.md` with a `title:`, `summary:` and the default layout. Label it as a sample to replace. Add one more sample per extra layout only if the user wants to preview them. If the events calendar is on, add one sample event post with an `event:` (see `docs/events.md`).

**Custom pages:** add any from question 14 in `src/pages/`, wrapped in `ZineLayout` (see `docs/pages-and-routes.md`).
- A landing page at `src/pages/index.astro` needs `timelineBase` set to another path.
- Put the landing page's styles in `theme/theme.css`.

## 4. Create the theme

Start from the default theme and adapt it to the spec:

```bash
cp -r core/theme theme
```

**`theme/theme.config.mjs`**
- `name`: e.g. `<zine>-theme`
- `layouts`: exactly the agreed layout names
- `defaultLayout`
- `overrides`: per question 27

**`theme/theme.css`**, following `docs/themes.md`:

1. **Shell:** set every `--shell-*` variable on `:root`, plus `color-scheme: light` or `dark`. Style `.shell-logo` per the logo treatment.
2. **Layouts:** write one `.layout-<name>` block per agreed layout.
   - Set `--e-bg`, `--e-fg`, `--e-accent`, `--e-font` and `--e-head`.
   - Add the details that give each layout its character (textures, title treatment, image treatment, blockquotes).
   - Use `var(--e-…)` in rules so overrides work. Don't leave a listed layout without a block.
3. **Constraints:** if the zine is light-only or dark-only, every layout must respect that. Restrict `overrides` so a post can't break it.
4. **Responsive:** add a `@media (max-width: 30rem)` block that undoes rotations and large offsets.
5. **Fonts:** prefer system font stacks. Use `@font-face` with files in `public/fonts/` only if the user supplied web fonts.

**Check readability:**
- body text at least 4.5:1 contrast against its background in every layout
- accents readable as link colours

## 5. Build and check

```bash
npm install
npm run build
```

- The build must succeed with no errors.
- An empty-gallery warning is fine when there are no gallery items yet.

Then preview with `npm run dev` or `npm run preview`. If you can take screenshots, check:
- the timeline, an entry page, a content page, and the gallery (if enabled)
- desktop width (about 1280px) and phone width (375px): no horizontal scrolling, text readable
- each layout, by temporarily setting the sample post's `layout:` (put it back afterwards)
- for `adult: true`: the age gate appears, shows the right age, and remembers the answer
- for `events`: the calendar page, an event entry's when/where line, and `/events.ics`
- `dist/sitemap.xml` lists the timeline, the pages and the sample post with the zine's `url`, and `dist/robots.txt` ends with its `Sitemap:` line. With `indexable: false` there must be no `dist/sitemap.xml`.
- for an unlinked zine: search the whole zine (outside `core/` and `node_modules/`) for the user's other names, sites and people. There must be no matches.

## 6. Write the zine's README and report

Write a short `README.md` for the zine:
- what it is
- how to run it (`npm install`, `npm run dev`, `npm run build`, `npm run release`)
- where content goes, with a pointer to `core/docs/`
- its theme's layouts and allowed overrides
- the "keeping it separate" checklist, if it must stay unlinked

Report to the user:
- the folder created
- the spec you built from
- the layouts with a one-line description each
- the draft pages that need their review
- anything left as a placeholder (domain, emails, fees)
- the next steps: review drafts, `git add -A && git commit`, create the remote repository, push, set up hosting (`docs/deploying.md`). If you added the release workflow, list the secrets and variables to add in the repository's settings (`FTP_USERNAME`, `FTP_PASSWORD`, `FTP_HOST`, `FTP_PARENT_DIR`, optional `FTP_PROTOCOL`, `FTP_PORT`, `RELEASE_TIMEZONE`)

# Updating a zine's core

When asked to update a zine to a newer zine-cms:

1. Note the core's current version (`core/package.json`), then run `git submodule update --remote core` (or, for an unlinked zine with a plain copy, copy the new version over `core/`).
2. Read `core/CHANGELOG.md` from that version up. Apply every **Breaking** and **Upgrading** step to the zine's own files, never to `core/`. Show the user what you changed.
3. Run `npm install` and `npm run build`. The build must succeed, and the checks in step 5 above that relate to the changes should pass.
4. Don't commit unless the user asks.

# Rules

- **Don't commit or push** unless the user asks. Ask before creating remote repositories or hosting projects.
- **Don't edit `core/`** in the new zine. If the engine needs a change, propose it for the zine-cms repository.
- **Don't reuse another zine's theme, favicon or wording** unless the user asks. Keep zines that must stay unlinked fully separate in name, text, links and accounts.
- **Write placeholders, not guesses**, for facts you don't know (credentials, prices, contact details, legal terms).
- **Don't publish real people's names or private details** in sample content.
