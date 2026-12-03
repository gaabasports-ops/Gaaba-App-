// Copies the PDF.js worker into public/ so the in-browser catalog viewer works offline.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const candidates = [
  'node_modules/pdfjs-dist/build/pdf.worker.min.mjs',
  'node_modules/pdfjs-dist/build/pdf.worker.mjs',
];
const destDir = path.join(root, 'public', 'pdfjs');
const dest = path.join(destDir, 'pdf.worker.min.mjs');

try {
  const src = candidates.map((c) => path.join(root, c)).find((c) => fs.existsSync(c));
  if (!src) throw new Error('pdfjs-dist worker not found');
  fs.mkdirSync(destDir, { recursive: true });
  fs.copyFileSync(src, dest);
  console.log(`[pdfjs] worker copied to public/pdfjs (${(fs.statSync(dest).size / 1024).toFixed(0)} KB)`);
} catch (err) {
  console.warn(`[pdfjs] skipped worker copy: ${err.message}`);
}
