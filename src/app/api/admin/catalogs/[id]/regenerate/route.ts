import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { regenerateCatalog } from '@/lib/data/catalogs';
import { assertSameOrigin, handle, json } from '@/lib/http';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin('catalogs', 'write');
    assertSameOrigin(req);
    const { id } = await params;
    const catalog = await regenerateCatalog(Number(id));
    return json({ item: catalog });
  });
}
