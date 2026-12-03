import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { uploadDir } from '@/lib/db';
import { assertSameOrigin, handle, HttpError, json } from '@/lib/http';

function detectImage(buffer: Buffer): string | null {
  if (buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpeg';
  if (buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buffer.length > 12 && buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') return 'webp';
  if (buffer.length > 6 && buffer.subarray(0, 3).toString('ascii') === 'GIF') return 'gif';
  return null;
}

export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireAdmin('dashboard', 'read');
    assertSameOrigin(req);

    const form = await req.formData();
    const file = form.get('file');
    const kind = String(form.get('kind') || 'image');
    if (!(file instanceof File)) throw new HttpError('No file provided.', 400);

    const maxBytes = kind === 'pdf' ? 40 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxBytes) throw new HttpError(`File is too large (maximum ${Math.round(maxBytes / 1048576)} MB).`, 413);

    const buffer = Buffer.from(await file.arrayBuffer());
    let output: Buffer;
    let ext: string;

    if (kind === 'pdf') {
      if (!buffer.subarray(0, 5).toString('latin1').startsWith('%PDF-')) throw new HttpError('Only PDF files are accepted.', 400);
      output = buffer;
      ext = 'pdf';
    } else {
      if (!detectImage(buffer)) throw new HttpError('Only JPG, PNG, WebP or GIF images are accepted.', 400);
      output = await sharp(buffer)
        .rotate()
        .flatten({ background: '#F3F0E8' })
        .resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 86, mozjpeg: true })
        .toBuffer();
      ext = 'jpg';
    }

    const folder = kind === 'pdf' ? 'catalogs' : kind === 'logo' ? 'brand' : `images/${new Date().toISOString().slice(0, 7)}`;
    const name = `${Date.now().toString(36)}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const rel = `${folder}/${name}`;
    const abs = path.join(uploadDir(), rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, output);

    return json({ path: rel, url: `/api/media/${rel}`, name: file.name, size: output.length }, 201);
  });
}
