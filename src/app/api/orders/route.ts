import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getCustomer } from '@/lib/auth';
import { createOrder } from '@/lib/data/orders';
import { sendEmail } from '@/lib/email';
import { formatMoney } from '@/lib/format';
import { assertSameOrigin, getClientIp, handle, HttpError, json } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';
import { getSettings } from '@/lib/settings';

const schema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, 'Enter your full name').max(100),
    email: z.string().trim().email('Enter a valid email address').max(160),
    phone: z.string().trim().min(5, 'Enter a phone number').max(30),
  }),
  address: z.object({
    address: z.string().trim().min(3, 'Enter your street address').max(200),
    city: z.string().trim().min(2, 'Enter your city').max(80),
    state: z.string().trim().max(80).optional().default(''),
    postal_code: z.string().trim().min(2, 'Enter a postal code').max(20),
    country: z.string().trim().min(2, 'Enter your country').max(80),
  }),
  shippingMethod: z.enum(['standard', 'express']),
  paymentMethod: z.enum(['cod', 'bank', 'card']),
  items: z
    .array(
      z.object({
        type: z.enum(['product', 'bundle']),
        productId: z.number().int().positive().optional(),
        bundleId: z.number().int().positive().optional(),
        variant: z.string().max(120).optional(),
        quantity: z.number().int().min(1).max(99),
      }),
    )
    .min(1, 'Your cart is empty')
    .max(50),
  discountCode: z.string().trim().max(40).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export async function POST(req: NextRequest) {
  return handle(async () => {
    assertSameOrigin(req);
    if (!rateLimit(`order:${getClientIp(req)}`, 20, 10 * 60 * 1000).ok) {
      throw new HttpError('Too many orders from this address. Please wait a few minutes.', 429);
    }
    const body = schema.parse(await req.json().catch(() => ({})));
    const settings = getSettings();
    if (body.paymentMethod === 'cod' && !settings.payment.cod_enabled) throw new HttpError('Cash on delivery is not available.', 400);
    if (body.paymentMethod === 'bank' && !settings.payment.bank_enabled) throw new HttpError('Bank transfer is not available.', 400);
    if (body.paymentMethod === 'card' && !settings.payment.card_enabled) throw new HttpError('Card payment is not available.', 400);

    const customer = await getCustomer();
    const order = createOrder({
      customer: body.customer,
      address: body.address,
      shippingMethod: body.shippingMethod,
      paymentMethod: body.paymentMethod,
      items: body.items,
      discountCode: body.discountCode || undefined,
      notes: body.notes,
      customerId: customer?.id ?? null,
    });

    const currency = settings.brand.currency;
    const lines = (order.items || [])
      .map((i) => `- ${i.quantity} × ${i.name}${i.variant && i.variant !== 'Bundle' ? ` (${i.variant})` : ''} — ${formatMoney(i.line_total, currency)}`)
      .join('\n');
    const paymentNote =
      body.paymentMethod === 'bank'
        ? `Bank transfer details:\n${settings.payment.bank_details}`
        : body.paymentMethod === 'cod'
          ? 'Payment: cash on delivery.'
          : 'Payment: card (demo gateway — no real charge).';
    await sendEmail({
      to: order.customer_email,
      subject: `Order confirmed — ${order.order_number}`,
      body: `Hi ${order.customer_name},\n\nThanks for your order. We are getting it ready.\n\nOrder ${order.order_number}\n${lines}\n\nSubtotal: ${formatMoney(order.subtotal, currency)}${order.discount_amount ? `\nDiscount (${order.discount_code}): -${formatMoney(order.discount_amount, currency)}` : ''}\nShipping: ${order.shipping_cost ? formatMoney(order.shipping_cost, currency) : 'Free'}\nTotal: ${formatMoney(order.total, currency)}\n\n${paymentNote}\n\nTrack your order: ${process.env.NEXT_PUBLIC_SITE_URL || ''}/order/${order.order_number}?token=${order.access_token}\n\n${settings.brand.name}\n${settings.brand.tagline}`,
    });

    return json({ orderNumber: order.order_number, accessToken: order.access_token, order }, 201);
  });
}
