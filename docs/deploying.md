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

## Automatic releases with GitHub Actions

`core/templates/github/workflows/release.yml` builds and publishes the zine every time something is merged (pushed) to `main`. You can also run it by hand from the repository's **Actions** tab.

Each run:

1. checks out the zine and its `core/` submodule (SSH submodule addresses are fetched over HTTPS)
2. runs `npm ci` and `npm run release`
3. creates a GitHub release named after the bundle (e.g. `gso-2026-12-09T1418`) with the zip attached, so every version can be downloaded again later
4. uploads the release folder to your server as `<FTP_PARENT_DIR>/gso-2026-12-09T1418/`

**Set it up in a zine:**

```bash
mkdir -p .github/workflows
cp core/templates/github/workflows/release.yml .github/workflows/
git add .github && git commit -m "Release workflow" && git push
```

Then in the repository on GitHub, under **Settings → Secrets and variables → Actions**, add:

| Name | Kind | Value |
|---|---|---|
| `FTP_USERNAME` | secret | FTP user |
| `FTP_PASSWORD` | secret | FTP password |
| `FTP_HOST` | variable (or secret) | server name, e.g. `ftp.example.com` |
| `FTP_PARENT_DIR` | variable (or secret) | folder that receives each release, e.g. `/sites/gso` |
| `FTP_PROTOCOL` | variable, optional | `ftps` (default, explicit TLS), `ftps-implicit` or `sftp` |
| `FTP_PORT` | variable, optional | only if the server uses a non-standard port |
| `RELEASE_TIMEZONE` | variable, optional | time zone for the timestamp in the release name (default `UTC`), e.g. `America/Vancouver` |

Notes:

- **The zine must point at a zine-cms version that has `scripts/release.mjs`.** Run `git submodule update --remote core` and commit before relying on the workflow.
- **Plain FTP isn't supported,** because it sends the password unencrypted. Your host needs FTPS (FTP over TLS) or SFTP; most hosting panels offer at least one.
- **Each release goes into its own folder;** older ones stay on the server. Point your web server (or a symlink) at the folder you want live, and delete old folders when you no longer need them.
- **A failed run** shows a red ✗ on the commit and in the Actions tab, with the reason (e.g. which FTP setting is missing). Fix it and use **Re-run jobs**, or run the workflow by hand.

## Hosting

Cloudflare Pages and Netlify both have free plans and build from a git repository:

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Output directory | `dist` |
| Node version | 22 or later (`NODE_VERSION=22` environment variable) |

Then:

- set `url` in `src/zine.config.mjs` to the real domain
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

Before committing, read `core/CHANGELOG.md` for every version since the zine's last update. Entries marked **Breaking** or **Upgrading** list changes to make in the zine itself (outside `core/`), such as renamed frontmatter or a package that's no longer needed.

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
