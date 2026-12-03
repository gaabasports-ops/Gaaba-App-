import { NextRequest } from 'next/server';
import { z } from 'zod';
import { hashPassword, setSessionCookie, signSession } from '@/lib/auth';
import { hashResetToken } from '@/lib/password';
import { getDb } from '@/lib/db';
import { assertSameOrigin, getClientIp, handle, HttpError, json } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';

const schema = z.object({
  token: z.string().trim().min(20).max(200),
  password: z.string().min(8, 'Use at least 8 characters').max(128),
});

export async function POST(req: NextRequest) {
  return handle(async () => {
    assertSameOrigin(req);
    if (!rateLimit(`reset:${getClientIp(req)}`, 10, 60 * 60 * 1000).ok) {
      throw new HttpError('Too many attempts. Please try again later.', 429);
    }
    const body = schema.parse(await req.json().catch(() => ({})));
    const db = getDb();
    const hash = hashResetToken(body.token);
    const now = new Date().toISOString();

    type Row = { id: number; name: string; email: string; role?: string; session_version: number; is_active: number };
    let table = '';
    let user: Row | undefined;
    for (const candidate of ['admin_users', 'customers']) {
      const row = db.prepare(`SELECT * FROM ${candidate} WHERE reset_token_hash = ?`).get(hash) as Row | undefined;
      if (row) {
        table = candidate;
        user = row;
        break;
      }
    }
    if (!user || !table) throw new HttpError('This reset link is invalid or has already been used.', 400);

    const expires = db.prepare(`SELECT reset_expires FROM ${table} WHERE id = ?`).get(user.id) as { reset_expires: string | null };
    if (!expires.reset_expires || new Date(expires.reset_expires).toISOString() < now) {
      throw new HttpError('This reset link has expired. Request a new one.', 400);
    }
    if (!user.is_active) throw new HttpError('This account has been disabled.', 403);

    const version = (Number(user.session_version) || 1) + 1;
    db.prepare(
      `UPDATE ${table} SET password_hash = ?, session_version = ?, reset_token_hash = NULL, reset_expires = NULL, last_login_at = datetime('now') WHERE id = ?`,
    ).run(hashPassword(body.password), version, user.id);

    const isAdmin = table === 'admin_users';
    const token = await signSession(
      { id: user.id, kind: isAdmin ? 'admin' : 'customer', role: isAdmin ? user.role || 'manager' : 'customer', ver: version, name: user.name, email: user.email },
      isAdmin ? '12h' : '30d',
    );
    await setSessionCookie(token, isAdmin ? 60 * 60 * 12 : 60 * 60 * 24 * 30);
    return json({ ok: true, kind: isAdmin ? 'admin' : 'customer' });
  });
}
