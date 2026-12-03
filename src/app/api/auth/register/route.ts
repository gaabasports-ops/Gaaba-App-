import { NextRequest } from 'next/server';
import { z } from 'zod';
import { hashPassword, setSessionCookie, signSession } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { assertSameOrigin, getClientIp, handle, HttpError, json } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80),
  email: z.string().trim().email('Enter a valid email address').max(160),
  phone: z.string().trim().max(30).optional().default(''),
  password: z.string().min(8, 'Use at least 8 characters').max(128),
});

export async function POST(req: NextRequest) {
  return handle(async () => {
    assertSameOrigin(req);
    if (!rateLimit(`register:${getClientIp(req)}`, 8, 60 * 60 * 1000).ok) {
      throw new HttpError('Too many accounts created from this address. Please try later.', 429);
    }
    const body = schema.parse(await req.json().catch(() => ({})));
    const db = getDb();
    const email = body.email.toLowerCase();
    const existing = db.prepare('SELECT id FROM customers WHERE LOWER(email) = ?').get(email);
    if (existing) throw new HttpError('An account with this email already exists. Sign in instead.', 409);

    const info = db
      .prepare('INSERT INTO customers (name, email, phone, password_hash, is_active, last_login_at) VALUES (?, ?, ?, ?, 1, datetime(\'now\'))')
      .run(body.name, email, body.phone, hashPassword(body.password));
    const id = Number(info.lastInsertRowid);

    const token = await signSession({ id, kind: 'customer', role: 'customer', ver: 1, name: body.name, email }, '30d');
    await setSessionCookie(token, 60 * 60 * 24 * 30);
    return json({ user: { id, name: body.name, email, role: 'customer' } }, 201);
  });
}
