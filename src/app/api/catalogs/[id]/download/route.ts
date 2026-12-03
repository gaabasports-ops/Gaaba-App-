import path from 'node:path';
import { ensureCatalogFile, getCatalogById, recordCatalogDownload } from '@/lib/data/catalogs';
import { uploadDir } from '@/lib/db';
import { handle, HttpError } from '@/lib/http';
import { serveFile } from '@/lib/serve';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const { id } = await params;
    const catalog = getCatalogById(Number(id));
    if (!catalog || !catalog.is_active) throw new HttpError('Catalog not found', 404);

    const ready = await ensureCatalogFile(catalog.id);
    recordCatalogDownload(catalog.id);

    const asDownload = new URL(req.url).searchParams.get('download') === '1';
    return serveFile(req, path.join(uploadDir(), ready.file_path), {
      download: asDownload ? ready.file_name : undefined,
      cache: 'no-store',
    });
  });
}
