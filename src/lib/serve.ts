import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
};

export function safeJoin(base: string, rel: string): string | null {
  const root = path.normalize(base);
  const target = path.normalize(path.join(root, rel));
  if (target !== root && !target.startsWith(root + path.sep)) return null;
  return target;
}

export function mimeFor(file: string): string {
  return MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
}

/** Streams a file with ETag, caching and HTTP Range support (needed for in-browser PDF preview). */
export function serveFile(
  req: Request,
  abs: string,
  opts: { download?: string; cache?: string } = {},
): Response {
  let stat: fs.Stats;
  try {
    stat = fs.statSync(abs);
  } catch {
    return new Response('Not found', { status: 404 });
  }
  if (!stat.isFile()) return new Response('Not found', { status: 404 });

  const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
  const filename = (opts.download || path.basename(abs)).replace(/["\\\r\n]/g, '');
  const headers = new Headers({
    'Content-Type': mimeFor(abs),
    'Accept-Ranges': 'bytes',
    ETag: etag,
    'Last-Modified': stat.mtime.toUTCString(),
    'Cache-Control': opts.cache || 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': `${opts.download ? 'attachment' : 'inline'}; filename="${filename}"`,
  });

  if (req.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers });

  const range = req.headers.get('range');
  const match = range ? /bytes=(\d*)-(\d*)/.exec(range) : null;
  if (match && (match[1] || match[2])) {
    let start = match[1] ? parseInt(match[1], 10) : 0;
    let end = match[2] ? parseInt(match[2], 10) : stat.size - 1;
    if (!match[1] && match[2]) {
      start = Math.max(0, stat.size - parseInt(match[2], 10));
      end = stat.size - 1;
    }
    end = Math.min(end, stat.size - 1);
    if (start <= end && start < stat.size) {
      headers.set('Content-Range', `bytes ${start}-${end}/${stat.size}`);
      headers.set('Content-Length', String(end - start + 1));
      const stream = fs.createReadStream(abs, { start, end });
      return new Response(Readable.toWeb(stream) as unknown as ReadableStream, { status: 206, headers });
    }
    headers.set('Content-Range', `bytes */${stat.size}`);
    return new Response(null, { status: 416, headers });
  }

  headers.set('Content-Length', String(stat.size));
  const stream = fs.createReadStream(abs);
  return new Response(Readable.toWeb(stream) as unknown as ReadableStream, { status: 200, headers });
}
