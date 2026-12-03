import { NextRequest } from 'next/server';
import { z } from 'zod';
import { hashPassword, requireCustomer, verifyPassword } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { assertSameOrigin, handle, HttpError, json } from '@/lib/http';

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160).optional(),
  phone: z.string().trim().max(30).optional().default(''),
  address: z.string().trim().max(200).optional().default(''),
  city: z.string().trim().max(80).optional().default(''),
  state: z.string().trim().max(80).optional().default(''),
  postal_code: z.string().trim().max(20).optional().default(''),
  country: z.string().trim().max(80).optional().default(''),
});

const passwordSchema = z.object({
  current_password: z.string().min(1).max(128),
  new_password: z.string().min(8, 'Use at least 8 characters').max(128),
});

export async function GET() {
  return handle(async () => {
    const customer = await requireCustomer();
    return json({ customer });
  });
}

export async function PATCH(req: NextRequest) {
  return handle(async () => {
    const customer = await requireCustomer();
    assertSameOrigin(req);
    const body = await req.json().catch(() => ({}));
    const db = getDb();

    if (body.current_password || body.new_password) {
      const parsed = passwordSchema.parse(body);
      const row = db.prepare('SELECT password_hash FROM customers WHERE id = ?').get(customer.id) as { password_hash: string };
      if (!verifyPassword(parsed.current_password, row.password_hash)) {
        throw new HttpError('Your current password is incorrect.', 400);
      }
      db.prepare('UPDATE customers SET password_hash = ?, session_version = session_version + 1 WHERE id = ?').run(
        hashPassword(parsed.new_password),
        customer.id,
      );
      return json({ ok: true, message: 'Password updated. Please sign in again.' });
    }

    const parsed = profileSchema.parse(body);
    const email = (parsed.email || customer.email).toLowerCase();
    const clash = db.prepare('SELECT id FROM customers WHERE LOWER(email) = ? AND id != ?').get(email, customer.id);
    if (clash) throw new HttpError('That email is already used by another account.', 409);

    db.prepare(
      `UPDATE customers SET name = ?, email = ?, phone = ?, address = ?, city = ?, state = ?, postal_code = ?, country = ? WHERE id = ?`,
    ).run(parsed.name, email, parsed.phone, parsed.address, parsed.city, parsed.state, parsed.postal_code, parsed.country, customer.id);
    return json({ ok: true, message: 'Profile updated.' });
  });
}
