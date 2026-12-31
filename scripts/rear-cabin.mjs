// Grades the rear-seat photo behind the homepage door scene and writes public/images/rear-cabin-*.
//   node scripts/rear-cabin.mjs path/to/photo.jpg
// Photo: Ammy K, https://www.pexels.com/photo/a-luxurious-car-interior-9651478/ (Pexels licence:
// free for commercial use, edits allowed, no credit needed).
// It warms the colour and sinks that car's own door frame (lower left, with its
// warning stickers) into shadow, so only the seats read through our door opening.
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';

const input = process.argv[2];
if (!input) { console.error('Usage: node scripts/rear-cabin.mjs photo.jpg'); process.exit(1); }
const root = new URL('..', import.meta.url).pathname;
const W = 1600;
const H = 1067;
const shade = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#0b0503" stop-opacity="0"/><stop offset="1" stop-color="#0b0503" stop-opacity=".5"/></linearGradient>
  </defs>
  <path filter="url(#b)" fill="#0b0605" d="M-40 500 L80 515 L200 620 L335 770 L430 930 L540 1110 L-40 1110Z"/>
  <path filter="url(#b)" fill="#0b0605" fill-opacity=".75" d="M-40 -40 L225 -40 L0 285 L0 520 L-40 520Z"/>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
</svg>`);
const base = await sharp(input).rotate().resize(W, H, { fit: 'cover' })
  .linear([0.96, 0.86, 0.73], [2, 0, -2]) // cool daylight to warm cabin light
  .composite([{ input: shade }]).png().toBuffer();
const widths = [640, 1024, W];
for (const w of widths) {
  const s = sharp(base).resize({ width: w });
  await s.clone().avif({ quality: 55, effort: 6 }).toFile(`${root}public/images/rear-cabin-${w}.avif`);
  await s.clone().webp({ quality: 76 }).toFile(`${root}public/images/rear-cabin-${w}.webp`);
}
const file = `${root}src/data/images.json`;
const manifest = JSON.parse(readFileSync(file));
manifest['rear-cabin'] = { widths, w: W, h: H };
writeFileSync(file, JSON.stringify(manifest, null, 1));
