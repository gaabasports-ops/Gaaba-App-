import { NextRequest } from 'next/server';
import { z } from 'zod';
import { createNotification } from '@/lib/data/admin';
import { getDb } from '@/lib/db';
import { assertSameOrigin, getClientIp, handle, HttpError, json } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(100),
  email: z.string().trim().email('Enter a valid email address').max(160),
  phone: z.string().trim().max(30).optional().default(''),
  subject: z.string().trim().min(2, 'Add a subject').max(140),
  message: z.string().trim().min(10, 'Write at least a sentence').max(3000),
  website: z.string().max(200).optional().default(''), // honeypot — must stay empty
});

export async function POST(req: NextRequest) {
  return handle(async () => {
    assertSameOrigin(req);
    if (!rateLimit(`contact:${getClientIp(req)}`, 8, 60 * 60 * 1000).ok) {
      throw new HttpError('Too many messages. Please try again later.', 429);
    }
    const body = schema.parse(await req.json().catch(() => ({})));
    if (body.website) return json({ ok: true, message: 'Thanks — we will be in touch.' }, 201);

    getDb()
      .prepare('INSERT INTO contact_messages (name, email, phone, subject, message, status) VALUES (?, ?, ?, ?, ?, ?)')
      .run(body.name, body.email, body.phone, body.subject, body.message, 'new');
    createNotification('message', `New message from ${body.name}`, body.subject, '/admin/messages');
    return json({ ok: true, message: 'Message received. We reply within one working day.' }, 201);
  });
}
