import { requireAdmin } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { handle, HttpError, json } from '@/lib/http';

export async function GET(_req: Request, { params }: { params: Promise<{ source: string }> }) {
  return handle(async () => {
    await requireAdmin('dashboard', 'read');
    const { source } = await params;
    const db = getDb();
    let rows: unknown[] = [];
    if (source === 'categories') {
      rows = db.prepare('SELECT id AS value, name AS label FROM categories ORDER BY sort_order ASC, name ASC').all();
    } else if (source === 'products') {
      rows = db.prepare("SELECT id AS value, name || ' — ' || sku AS label FROM products ORDER BY name ASC").all();
    } else if (source === 'kit_levels') {
      rows = db.prepare('SELECT slug AS value, name AS label FROM kit_levels ORDER BY sort_order ASC').all();
    } else {
      throw new HttpError('Unknown option source', 404);
    }
    return json({ options: rows });
  });
}
