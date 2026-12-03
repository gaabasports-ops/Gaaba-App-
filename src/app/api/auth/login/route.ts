import { NextRequest } from 'next/server';
import { z } from 'zod';
import { hashPassword, setSessionCookie, signSession, verifyPassword } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { assertSameOrigin, getClientIp, handle, HttpError, json } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email address').max(160),
  password: z.string().min(1, 'Enter your password').max(128),
  kind: z.enum(['admin', 'customer']).default('customer'),
});

const DUMMY_HASH = hashPassword('gaaba-dummy-password');

export async function POST(req: NextRequest) {
  return handle(async () => {
    assertSameOrigin(req);
    if (!rateLimit(`login:${getClientIp(req)}`, 10, 15 * 60 * 1000).ok) {
      throw new HttpError('Too many sign-in attempts. Please wait a few minutes.', 429);
    }
    const body = schema.parse(await req.json().catch(() => ({})));
    const email = body.email.toLowerCase();
    const db = getDb();
    const table = body.kind === 'admin' ? 'admin_users' : 'customers';
    const user = db.prepare(`SELECT * FROM ${table} WHERE LOWER(email) = ?`).get(email) as
      | { id: number; name: string; email: string; password_hash: string; is_active: number; role?: string; session_version?: number }
      | undefined;

    const valid = verifyPassword(body.password, user?.password_hash || DUMMY_HASH);
    if (!user || !valid) throw new HttpError('Invalid email or password.', 401);
    if (!user.is_active) throw new HttpError('This account has been disabled. Contact support.', 403);

    const isAdmin = body.kind === 'admin';
    const token = await signSession(
      {
        id: user.id,
        kind: isAdmin ? 'admin' : 'customer',
        role: isAdmin ? user.role || 'manager' : 'customer',
        ver: Number(user.session_version) || 1,
        name: user.name,
        email: user.email,
      },
      isAdmin ? '12h' : '30d',
    );
    await setSessionCookie(token, isAdmin ? 60 * 60 * 12 : 60 * 60 * 24 * 30);
    db.prepare(`UPDATE ${table} SET last_login_at = datetime('now') WHERE id = ?`).run(user.id);

    return json({ user: { id: user.id, name: user.name, email: user.email, role: isAdmin ? user.role : 'customer' }, kind: body.kind });
  });
}
