import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { afterDelete, afterSave, beforeDelete, beforeSave } from '@/lib/admin/hooks';
import { getResource } from '@/lib/admin/resources';
import { buildSchema, serialize } from '@/lib/admin/validate';
import { getDb } from '@/lib/db';
import { assertSameOrigin, handle, HttpError, json } from '@/lib/http';

type Ctx = { params: Promise<{ resource: string; id: string }> };

function resolve(key: string, id: string) {
  const resource = getResource(key);
  if (!resource) throw new HttpError('Unknown resource', 404);
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) throw new HttpError('Invalid id', 400);
  const existing = getDb().prepare(`SELECT * FROM ${resource.table} WHERE id = ?`).get(numericId) as
    | Record<string, unknown>
    | undefined;
  if (!existing) throw new HttpError('Record not found', 404);
  return { resource, id: numericId, existing };
}

export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const { resource: key, id } = await params;
    const { resource, existing } = resolve(key, id);
    await requireAdmin(resource.permission, 'read');
    return json({ item: existing });
  });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const { resource: key, id } = await params;
    const { resource, id: numericId, existing } = resolve(key, id);
    if (resource.allowEdit === false) throw new HttpError('Editing is not allowed here.', 405);
    const admin = await requireAdmin(resource.permission, 'write');
    assertSameOrigin(req);

    const body = await req.json().catch(() => ({}));
    const parsed = buildSchema(resource.fields, true).parse(body);
    const data = beforeSave(resource, serialize(resource.fields, parsed as Record<string, unknown>), {
      id: numericId,
      existing,
      adminId: admin.id,
    });

    const columns = Object.keys(data);
    if (!columns.length) throw new HttpError('Nothing to update.', 400);

    try {
      getDb()
        .prepare(`UPDATE ${resource.table} SET ${columns.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`)
        .run(...columns.map((c) => data[c]), numericId);
    } catch (err) {
      const code = (err as { code?: string }).code || '';
      if (code.startsWith('SQLITE_CONSTRAINT')) {
        throw new HttpError('A record with one of these values already exists (slug, email, SKU or code must be unique).', 409);
      }
      throw err;
    }

    afterSave(resource, data, { id: numericId, previousProductId: existing.product_id ? Number(existing.product_id) : undefined });
    const item = getDb().prepare(`SELECT * FROM ${resource.table} WHERE id = ?`).get(numericId);
    return json({ item });
  });
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const { resource: key, id } = await params;
    const { resource, id: numericId, existing } = resolve(key, id);
    if (resource.allowDelete === false) throw new HttpError('Deleting is not allowed here.', 405);
    const admin = await requireAdmin(resource.permission, 'delete');
    assertSameOrigin(req);

    beforeDelete(resource, numericId, admin.id);
    getDb().prepare(`DELETE FROM ${resource.table} WHERE id = ?`).run(numericId);
    afterDelete(resource, existing);
    return json({ ok: true });
  });
}
