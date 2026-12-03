import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { listNotifications, unreadNotificationCount } from '@/lib/data/admin';
import { getDb } from '@/lib/db';
import { assertSameOrigin, handle, json } from '@/lib/http';

export async function GET() {
  return handle(async () => {
    await requireAdmin('notifications', 'read');
    return json({ items: listNotifications(50), unread: unreadNotificationCount() });
  });
}

const schema = z.object({ id: z.number().int().positive().optional(), all: z.boolean().optional() });

export async function PATCH(req: NextRequest) {
  return handle(async () => {
    await requireAdmin('notifications', 'write');
    assertSameOrigin(req);
    const body = schema.parse(await req.json().catch(() => ({})));
    const db = getDb();
    if (body.all) db.prepare('UPDATE notifications SET is_read = 1 WHERE is_read = 0').run();
    else if (body.id) db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(body.id);
    return json({ ok: true, unread: unreadNotificationCount() });
  });
}
