import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/db';
import { assertSameOrigin, getClientIp, handle, HttpError, json } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';

const schema = z.object({ email: z.string().trim().email('Enter a valid email address').max(160) });

export async function POST(req: NextRequest) {
  return handle(async () => {
    assertSameOrigin(req);
    if (!rateLimit(`newsletter:${getClientIp(req)}`, 10, 60 * 60 * 1000).ok) {
      throw new HttpError('Too many attempts. Please try again later.', 429);
    }
    const { email } = schema.parse(await req.json().catch(() => ({})));
    getDb()
      .prepare(
        `INSERT INTO newsletter_subscribers (email, is_active) VALUES (?, 1)
         ON CONFLICT(email) DO UPDATE SET is_active = 1`,
      )
      .run(email.toLowerCase());
    return json({ ok: true, message: 'You are on the list. Welcome to the corner.' }, 201);
  });
}
