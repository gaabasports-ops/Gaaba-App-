import { NextRequest } from 'next/server';
import { z } from 'zod';
import { createNotification } from '@/lib/data/admin';
import { getProductById } from '@/lib/data/products';
import { getDb } from '@/lib/db';
import { assertSameOrigin, getClientIp, handle, HttpError, json } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';

const schema = z.object({
  product_id: z.number().int().positive(),
  customer_name: z.string().trim().min(2, 'Enter your name').max(80),
  customer_email: z.string().trim().email().max(160).optional().or(z.literal('')),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2, 'Add a short headline').max(120),
  body: z.string().trim().min(10, 'Write at least a sentence').max(2000),
});

export async function POST(req: NextRequest) {
  return handle(async () => {
    assertSameOrigin(req);
    if (!rateLimit(`review:${getClientIp(req)}`, 8, 60 * 60 * 1000).ok) {
      throw new HttpError('You have submitted several reviews recently. Please try again later.', 429);
    }
    const body = schema.parse(await req.json().catch(() => ({})));
    const product = getProductById(body.product_id);
    if (!product) throw new HttpError('Product not found.', 404);

    getDb()
      .prepare(
        'INSERT INTO reviews (product_id, customer_name, customer_email, rating, title, body, is_approved, is_featured) VALUES (?, ?, ?, ?, ?, ?, 0, 0)',
      )
      .run(body.product_id, body.customer_name, body.customer_email || '', body.rating, body.title, body.body);

    createNotification('review', `New review for ${product.name}`, `${body.customer_name} left a ${body.rating}-star review.`, '/admin/reviews');
    return json({ ok: true, message: 'Thanks. Your review will appear once approved.' }, 201);
  });
}
