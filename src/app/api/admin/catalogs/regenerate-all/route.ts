import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listCatalogs, regenerateCatalog } from '@/lib/data/catalogs';
import { assertSameOrigin, handle, json } from '@/lib/http';

export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireAdmin('catalogs', 'write');
    assertSameOrigin(req);
    const results = [];
    for (const catalog of listCatalogs({ activeOnly: false })) {
      if (catalog.source !== 'generated') continue;
      results.push(await regenerateCatalog(catalog.id));
    }
    return json({ items: results });
  });
}
