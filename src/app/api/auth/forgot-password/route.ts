import { NextRequest } from 'next/server';
import { z } from 'zod';
import { generateResetToken } from '@/lib/password';
import { getDb } from '@/lib/db';
import { sendEmail } from '@/lib/email';
import { assertSameOrigin, getClientIp, handle, HttpError, json, siteOrigin } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';
import { getSettings } from '@/lib/settings';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email address').max(160),
  kind: z.enum(['admin', 'customer']).default('customer'),
});

export async function POST(req: NextRequest) {
  return handle(async () => {
    assertSameOrigin(req);
    if (!rateLimit(`forgot:${getClientIp(req)}`, 6, 60 * 60 * 1000).ok) {
      throw new HttpError('Too many requests. Please try again later.', 429);
    }
    const body = schema.parse(await req.json().catch(() => ({})));
    const db = getDb();
    const table = body.kind === 'admin' ? 'admin_users' : 'customers';
    const user = db.prepare(`SELECT id, name, email FROM ${table} WHERE LOWER(email) = ? AND is_active = 1`).get(body.email.toLowerCase()) as
      | { id: number; name: string; email: string }
      | undefined;

    let devResetUrl = '';
    if (user) {
      const { token, hash, expires } = generateResetToken();
      db.prepare(`UPDATE ${table} SET reset_token_hash = ?, reset_expires = ? WHERE id = ?`).run(hash, expires, user.id);
      const path = body.kind === 'admin' ? '/admin/reset-password' : '/reset-password';
      const url = `${siteOrigin(req)}${path}?token=${token}`;
      const settings = getSettings();
      await sendEmail({
        to: user.email,
        subject: `Reset your ${settings.brand.name} password`,
        body: `Hi ${user.name},\n\nUse the link below to choose a new password. It expires in one hour.\n\n${url}\n\nIf you did not request this, you can ignore this email.\n\n${settings.brand.name}`,
      });
      if (process.env.NODE_ENV !== 'production') devResetUrl = url;
    }

    return json({
      ok: true,
      message: 'If an account exists for that email, a reset link is on its way.',
      ...(devResetUrl ? { devResetUrl } : {}),
    });
  });
}
