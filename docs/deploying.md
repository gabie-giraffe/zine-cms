# Deploying and updating

## Build

```bash
npm run build     # syncs content/, then writes the static site to dist/
npm run preview   # serve dist/ locally to check it
```

`dist/` is plain HTML, CSS and JavaScript, so it can be hosted anywhere.

## Release bundles

```bash
npm run release
```

This builds the zine, then:

1. moves `dist/` to `releases/<releaseName>-YYYY-MM-DDThhmm/` (local time, e.g. `releases/gso-2026-12-09T0801/`)
2. zips it to `releases/gso-2026-12-09T0801.zip`, which extracts to that same folder

Set `releaseName` in `src/zine.config.mjs` and add `releases/` to the zine's `.gitignore`. Add this to the zine's `package.json` scripts:

```json
"release": "astro build && node core/scripts/release.mjs"
```

It uses the `zip` command, which macOS and Linux include.

## Hosting

Cloudflare Pages and Netlify both have free plans and build from a git repository:

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Output directory | `dist` |
| Node version | 22 or later (`NODE_VERSION=22` environment variable) |

Then:

- set `url` in `src/zine.config.mjs` to the real domain
- add `Sitemap: https://<domain>/sitemap-index.xml` to `public/robots.txt` if the zine should be found
- keep media files under 25 MB (Cloudflare Pages' per-file limit)

## The core as a git submodule

A submodule pins the exact version of zine-cms each zine uses.

**Add it to a zine:**

```bash
git submodule add https://github.com/<you>/zine-cms.git core
git commit -m "Add zine-cms"
```

**Clone a zine with its core:**

```bash
git clone --recurse-submodules <zine repo URL>
# or, after a normal clone:
git submodule update --init
```

**Update a zine to the latest core:**

```bash
git submodule update --remote core
npm install
npm run build      # check nothing broke
git commit -am "Update zine-cms"
```

Hosts fetch public submodules automatically. A private core needs a deploy key or token on the host.

**Change the core:** work in the `zine-cms` repo itself (not inside a zine's `core/`), commit and push, then update each zine as above. Edits made inside a zine's `core/` are easy to lose.

## Keeping a zine unlinked from your other ones

The submodule's URL is recorded in the zine's `.gitmodules` file, which anyone with access to the repo can read. If a zine must not be connected to your other identities:

- fork zine-cms into that zine's own account and use the fork as its submodule, **or**
- copy zine-cms into `core/` as plain files (no submodule) and update it by copying a newer version over it

Also give that zine:

- its own git identity: `git config user.name …` and `git config user.email …` in that repo
- its own hosting account and domain
- no shared analytics
- only copies (no symlinks) in `content/`
