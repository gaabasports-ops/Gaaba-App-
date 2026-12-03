import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { assertSameOrigin, handle, HttpError, json } from '@/lib/http';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin('products', 'write');
    assertSameOrigin(req);
    const { id } = await params;
    const db = getDb();
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(id)) as Record<string, unknown> | undefined;
    if (!row) throw new HttpError('Product not found', 404);

    const copy: Record<string, unknown> = { ...row };
    delete copy.id;
    delete copy.category_name;
    delete copy.category_slug;
    copy.name = `${row.name} (Copy)`;
    copy.slug = `${row.slug}-copy-${Date.now().toString(36)}`;
    copy.sku = `${row.sku}-COPY`;
    copy.is_active = 0;

    const columns = Object.keys(copy);
    const info = db
      .prepare(`INSERT INTO products (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`)
      .run(...columns.map((c) => copy[c]));
    const item = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(info.lastInsertRowid));
    return json({ item }, 201);
  });
}
