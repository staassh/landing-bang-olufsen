// npm run images — masters from src/assets/images/raw -> public/assets/images
// For every width: AVIF + WebP + JPEG (fallback). Prints the size before / after for the README.
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { IMAGE_WIDTHS, QUALITY } from './images.config.js';

const INPUT_DIR = path.resolve('src/assets/images/raw');
const OUTPUT_DIR = path.resolve('public/assets/images');

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

async function run() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  const files = (await fs.readdir(INPUT_DIR)).filter((file) => /\.(png|jpe?g)$/i.test(file));
  const totals = { raw: 0, avif: 0, webp: 0, jpg: 0 };

  for (const file of files) {
    const name = path.parse(file).name;
    const rule = IMAGE_WIDTHS.find(({ test }) => test.test(name));
    if (!rule) throw new Error(`No widths configured for ${file} (scripts/images.config.js)`);

    const input = path.join(INPUT_DIR, file);
    totals.raw += (await fs.stat(input)).size;

    for (const width of rule.widths) {
      const base = sharp(input).resize({ width, withoutEnlargement: true });
      const out = (ext) => path.join(OUTPUT_DIR, `${name}-${width}.${ext}`);

      await base.clone().avif({ quality: QUALITY.avif }).toFile(out('avif'));
      await base.clone().webp({ quality: QUALITY.webp }).toFile(out('webp'));
      await base.clone().jpeg({ quality: QUALITY.jpeg, mozjpeg: true }).toFile(out('jpg'));

      for (const ext of ['avif', 'webp', 'jpg']) totals[ext] += (await fs.stat(out(ext))).size;
    }
  }

  console.log(`Masters: ${files.length}, total ${kb(totals.raw)}`);
  console.log(`AVIF ${kb(totals.avif)} | WebP ${kb(totals.webp)} | JPEG ${kb(totals.jpg)}`);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
