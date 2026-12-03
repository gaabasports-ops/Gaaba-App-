import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireCustomer } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { assertSameOrigin, handle, json } from '@/lib/http';

export async function GET() {
  return handle(async () => {
    const customer = await requireCustomer();
    const rows = getDb().prepare('SELECT product_id FROM wishlists WHERE customer_id = ?').all(customer.id) as { product_id: number }[];
    return json({ ids: rows.map((r) => r.product_id) });
  });
}

const schema = z.object({ ids: z.array(z.number().int().positive()).max(200) });

export async function PUT(req: NextRequest) {
  return handle(async () => {
    const customer = await requireCustomer();
    assertSameOrigin(req);
    const { ids } = schema.parse(await req.json().catch(() => ({})));
    const db = getDb();
    const tx = db.transaction(() => {
      db.prepare('DELETE FROM wishlists WHERE customer_id = ?').run(customer.id);
      const insert = db.prepare('INSERT OR IGNORE INTO wishlists (customer_id, product_id) VALUES (?, ?)');
      for (const id of ids) insert.run(customer.id, id);
    });
    tx();
    return json({ ok: true, ids });
  });
}
