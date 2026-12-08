#!/usr/bin/env node
// Re-save a photo without its metadata (EXIF: GPS location, camera, dates), rotated upright,
// and no wider than max-width. Run from a zine folder:
//   node core/scripts/clean-image.mjs <input> <output> [max-width=2000]
// Output format follows the output extension (.jpg, .png, .webp). Uses sharp, which Astro installs.
import sharp from 'sharp';

const [input, output, maxWidth = '2000'] = process.argv.slice(2);
if (!input || !output) {
  console.error('Usage: node core/scripts/clean-image.mjs <input> <output> [max-width]');
  process.exit(1);
}
// sharp drops all metadata unless asked to keep it; .rotate() applies the EXIF orientation first.
const info = await sharp(input).rotate().resize({ width: Number(maxWidth), withoutEnlargement: true }).toFile(output);
console.log(`${output}: ${info.width}×${info.height}, metadata removed`);
