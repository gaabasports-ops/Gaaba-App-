import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { adminList } from '@/lib/data/admin';
import { afterSave, beforeSave } from '@/lib/admin/hooks';
import { getResource } from '@/lib/admin/resources';
import { buildSchema, serialize } from '@/lib/admin/validate';
import { getDb } from '@/lib/db';
import { assertSameOrigin, handle, HttpError, json } from '@/lib/http';

type Ctx = { params: Promise<{ resource: string }> };

function resolve(key: string) {
  const resource = getResource(key);
  if (!resource) throw new HttpError('Unknown resource', 404);
  return resource;
}

export async function GET(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const { resource: key } = await params;
    const resource = resolve(key);
    await requireAdmin(resource.permission, 'read');

    const sp = req.nextUrl.searchParams;
    const filters: Record<string, unknown> = {};
    for (const f of resource.filters || []) {
      const value = sp.get(f.name);
      if (value !== null && value !== '') filters[f.name] = value;
    }

    const list = adminList(resource.table, {
      from: resource.from,
      select: resource.select,
      q: sp.get('q') || undefined,
      searchColumns: resource.searchColumns,
      filters,
      sort: sp.get('sort') || resource.defaultSort,
      page: Number(sp.get('page') || 1),
      pageSize: Number(sp.get('pageSize') || 20),
    });
    return json(list);
  });
}

export async function POST(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const { resource: key } = await params;
    const resource = resolve(key);
    if (resource.allowCreate === false) throw new HttpError('Creating is not allowed here.', 405);
    const admin = await requireAdmin(resource.permission, 'write');
    assertSameOrigin(req);

    const body = await req.json().catch(() => ({}));
    const parsed = buildSchema(resource.fields, false).parse(body);
    const data = beforeSave(resource, serialize(resource.fields, parsed as Record<string, unknown>), { adminId: admin.id });

    const columns = Object.keys(data);
    if (!columns.length) throw new HttpError('Nothing to save.', 400);

    let id = 0;
    try {
      const info = getDb()
        .prepare(`INSERT INTO ${resource.table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`)
        .run(...columns.map((c) => data[c]));
      id = Number(info.lastInsertRowid);
    } catch (err) {
      const code = (err as { code?: string }).code || '';
      if (code.startsWith('SQLITE_CONSTRAINT')) {
        throw new HttpError('A record with one of these values already exists (slug, email, SKU or code must be unique).', 409);
      }
      throw err;
    }

    afterSave(resource, data, { id });
    const item = getDb().prepare(`SELECT * FROM ${resource.table} WHERE id = ?`).get(id);
    return json({ item }, 201);
  });
}
