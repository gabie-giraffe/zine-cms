#!/usr/bin/env node
// `npm run sync` from a zine folder. Add `-- --dry` to list what would publish without writing.
// (Syncing also happens automatically on `npm run dev` and `npm run build`.)
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { runSync } from './sync.mjs';

const root = process.cwd();
const dry = process.argv.includes('--dry') || process.argv.includes('--dry-run');
let site = {};
try {
  site = (await import(pathToFileURL(path.join(root, 'src', 'zine.config.mjs')).href)).default;
} catch (e) {
  console.error(`✗ Couldn't load src/zine.config.mjs: ${e.message}`);
  process.exit(1);
}
try {
  const r = runSync({ root, forbidTags: site.forbidTags, dry });
  console.log(r.summary);
  for (const w of r.warnings) console.log('  ⚠ ' + w);
  if (dry) {
    console.log('\nDry run, nothing written. Would publish:');
    for (const f of r.files) console.log('  ' + f);
  }
} catch (e) {
  console.error('✗ ' + e.message);
  process.exit(1);
}
