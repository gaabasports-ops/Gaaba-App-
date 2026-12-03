import { NextRequest } from 'next/server';
import { z } from 'zod';
import { evaluateDiscount } from '@/lib/data/orders';
import { assertSameOrigin, handle, json } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/http';

const schema = z.object({
  code: z.string().trim().min(2).max(40),
  subtotal: z.number().min(0).max(1_000_000),
});

export async function POST(req: NextRequest) {
  return handle(async () => {
    assertSameOrigin(req);
    if (!rateLimit(`promo:${getClientIp(req)}`, 30, 10 * 60 * 1000).ok) {
      return json({ error: 'Too many attempts. Please wait a moment.' }, 429);
    }
    const body = schema.parse(await req.json().catch(() => ({})));
    const { discount, amount } = evaluateDiscount(body.code, body.subtotal);
    return json({
      code: discount.code,
      type: discount.type,
      value: discount.value,
      min_order: discount.min_order,
      description: discount.description,
      amount,
    });
  });
}
