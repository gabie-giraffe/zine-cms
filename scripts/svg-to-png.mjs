#!/usr/bin/env node
// Render an SVG to PNG (e.g. a generated cover image for social previews).
// Run from a zine folder:  node core/scripts/svg-to-png.mjs cover.svg cover.png [width]
// Uses sharp, which Astro already installs in every zine.
import sharp from 'sharp';

const [input, output, width = '1200'] = process.argv.slice(2);
if (!input || !output) {
  console.error('Usage: node core/scripts/svg-to-png.mjs <input.svg> <output.png> [width]');
  process.exit(1);
}
const info = await sharp(input, { density: 144 }).resize({ width: Number(width) }).png().toFile(output);
console.log(`${output}: ${info.width}×${info.height}`);
