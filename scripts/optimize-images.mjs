/**
 * Builds the optimised seed media in `public/seed` from:
 *   1. Raw generated photography in `.cache/raw/<name>.png|jpg`
 *   2. Branded illustration placeholders for products without a photo
 *
 * Usage: npm run optimize:images
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { PLACEHOLDERS, wrapPlaceholder } from './placeholder-svgs.mjs';

const ROOT = process.cwd();
const RAW = path.join(ROOT, '.cache', 'raw');
const OUT_PRODUCTS = path.join(ROOT, 'public', 'seed', 'products');
const OUT_EDITORIAL = path.join(ROOT, 'public', 'seed', 'editorial');

const PRODUCTS = [
  'pro-fight-gloves',
  'training-gloves',
  'sparring-gloves',
  'bag-gloves',
  'hand-wraps-red',
  'hand-wraps-black',
  'heavy-bag',
  'speed-bag',
  'double-end-bag',
  'head-guard-black',
  'head-guard-red',
  'mouth-guard',
  'mouth-guard-case',
  'tee',
  'tank',
  'hoodie',
  'shorts',
  'shoes-high',
  'shoes-low',
  'jump-rope',
  'focus-mitts',
  'gym-timer',
  'gym-bag',
  'water-bottle',
];

const JPEG = { quality: 84, mozjpeg: true };

function findRaw(name) {
  for (const ext of ['.png', '.jpg', '.jpeg', '.webp']) {
    const file = path.join(RAW, `${name}${ext}`);
    if (fs.existsSync(file)) return file;
  }
  return null;
}

async function writeVariants(input, base) {
  const image = sharp(input);
  const meta = await image.metadata();
  const w = meta.width || 1200;
  const h = meta.height || 900;

  // 1 — main 4:3 image
  await sharp(input).resize(1200, 900, { fit: 'cover', position: 'centre' }).jpeg(JPEG).toFile(`${base}-1.jpg`);

  // 2 — square crop for cards and thumbnails
  const side = Math.min(w, h);
  await sharp(input)
    .extract({ left: Math.round((w - side) / 2), top: Math.round((h - side) / 2), width: side, height: side })
    .resize(900, 900, { fit: 'cover' })
    .jpeg(JPEG)
    .toFile(`${base}-2.jpg`);

  // 3 — detail close-up
  const dw = Math.round(Math.min(w, h * (4 / 3)) * 0.62);
  const dh = Math.round(dw * 0.75);
  await sharp(input)
    .extract({ left: Math.round((w - dw) / 2), top: Math.round((h - dh) / 2), width: Math.min(dw, w), height: Math.min(dh, h) })
    .resize(1200, 900, { fit: 'cover' })
    .jpeg(JPEG)
    .toFile(`${base}-3.jpg`);
}

async function buildEditorial() {
  const raw = findRaw('hero');
  if (!raw) return false;
  const meta = await sharp(raw).metadata();
  const w = meta.width || 1584;
  const h = meta.height || 672;

  await sharp(raw).resize(1920, null, { withoutEnlargement: true }).jpeg(JPEG).toFile(path.join(OUT_EDITORIAL, 'hero-1.jpg'));

  const cw = Math.min(w, Math.round(h * (4 / 3)));
  const ch = Math.min(h, Math.round(cw * 0.75));
  await sharp(raw)
    .extract({ left: Math.max(0, w - cw), top: Math.max(0, h - ch), width: cw, height: ch })
    .resize(1200, 900, { fit: 'cover' })
    .jpeg(JPEG)
    .toFile(path.join(OUT_EDITORIAL, 'hero-2.jpg'));

  await sharp(raw)
    .extract({ left: 0, top: Math.max(0, h - ch), width: cw, height: ch })
    .resize(1200, 900, { fit: 'cover' })
    .jpeg(JPEG)
    .toFile(path.join(OUT_EDITORIAL, 'hero-3.jpg'));
  return true;
}

async function main() {
  fs.mkdirSync(OUT_PRODUCTS, { recursive: true });
  fs.mkdirSync(OUT_EDITORIAL, { recursive: true });

  let photos = 0;
  let illustrations = 0;
  for (const name of PRODUCTS) {
    const raw = findRaw(name);
    const base = path.join(OUT_PRODUCTS, name);
    if (raw) {
      await writeVariants(raw, base);
      photos += 1;
      console.log(`photo        ${name}`);
      continue;
    }
    const draw = PLACEHOLDERS[name];
    if (!draw) {
      console.warn(`missing      ${name} (no photo and no illustration)`);
      continue;
    }
    const svg = Buffer.from(wrapPlaceholder(draw()));
    await writeVariants(svg, base);
    illustrations += 1;
    console.log(`illustration ${name}`);
  }

  const editorial = await buildEditorial();
  if (!editorial) {
    // Fall back to the hero-style dark gradient so editorial slots are never empty.
    const fallback = Buffer.from(
      wrapPlaceholder(
        `<rect width="1200" height="900" fill="#0A0A0B"/><path d="M0 620 L1200 420 L1200 900 L0 900 Z" fill="#161618"/><rect x="0" y="0" width="18" height="900" fill="#E10600"/>`,
      ),
    );
    for (const n of [1, 2, 3]) {
      await sharp(fallback).jpeg(JPEG).toFile(path.join(OUT_EDITORIAL, `hero-${n}.jpg`));
    }
  }

  // Generic fallback used when a product has no image at all.
  await sharp(Buffer.from(wrapPlaceholder(`<rect x="500" y="340" width="200" height="14" fill="#E10600"/><rect x="500" y="380" width="200" height="14" fill="#151517"/>`)))
    .resize(1200, 900)
    .jpeg(JPEG)
    .toFile(path.join(ROOT, 'public', 'seed', 'placeholder.jpg'));

  console.log(`\nDone: ${photos} photos, ${illustrations} illustrations.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
