#!/usr/bin/env node
// Package the built site for release. Run from a zine folder after `astro build`:
//   node core/scripts/release.mjs
// Moves dist/ to releases/<releaseName>-YYYY-MM-DDThhmm/ and zips it to
// releases/<releaseName>-YYYY-MM-DDThhmm.zip, which extracts to that folder.
// <releaseName> comes from `releaseName` in src/zine.config.mjs. The timestamp uses this computer's local time.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = path.join(root, 'dist');
const fail = (m) => {
  console.error('✗ ' + m);
  process.exit(1);
};

let site;
try {
  site = (await import(pathToFileURL(path.join(root, 'src', 'zine.config.mjs')).href)).default;
} catch (e) {
  fail(`Couldn't load src/zine.config.mjs: ${e.message}`);
}
const prefix = site.releaseName;
if (!prefix || !/^[a-z0-9-]+$/i.test(prefix)) fail('Set `releaseName` in src/zine.config.mjs (letters, digits and dashes, e.g. "gso").');
if (!fs.existsSync(path.join(dist, 'index.html'))) fail('No build found in dist/. Run `npm run build` first (or use `npm run release`, which builds).');

const d = new Date();
const p2 = (n) => String(n).padStart(2, '0');
const stamp = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}${p2(d.getMinutes())}`;
const name = `${prefix}-${stamp}`;
const releases = path.join(root, 'releases');
const folder = path.join(releases, name);
const zip = path.join(releases, `${name}.zip`);

if (fs.existsSync(folder) || fs.existsSync(zip)) fail(`releases/${name} already exists. Wait a minute and try again.`);
fs.mkdirSync(releases, { recursive: true });
fs.renameSync(dist, folder);

// Files 644, folders 755, so any web server can read the site once the zip is extracted.
(function normalize(dir) {
  fs.chmodSync(dir, 0o755);
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) normalize(p);
    else if (d.isFile()) fs.chmodSync(p, 0o644);
  }
})(folder);

try {
  // zip from inside releases/ so the archive's top level is the <name>/ folder
  execFileSync('zip', ['-qr', '-X', `${name}.zip`, name], { cwd: releases, stdio: 'inherit' });
} catch (e) {
  fail(`Couldn't create the zip (${e.message}). The build is in releases/${name}/.`);
}

const mb = (fs.statSync(zip).size / 1e6).toFixed(1);
console.log(`✓ releases/${name}/\n✓ releases/${name}.zip (${mb} MB)`);
