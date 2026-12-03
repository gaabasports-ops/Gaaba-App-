import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { getOrderById, getOrderHistory, ORDER_STATUSES, updateOrderStatus } from '@/lib/data/orders';
import { sendEmail } from '@/lib/email';
import { formatMoney } from '@/lib/format';
import { assertSameOrigin, handle, HttpError, json } from '@/lib/http';
import { getSettings } from '@/lib/settings';

const schema = z.object({
  status: z.enum(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']).optional(),
  tracking_number: z.string().max(120).optional(),
  carrier: z.string().max(80).optional(),
  notes: z.string().max(2000).optional(),
  payment_status: z.enum(['unpaid', 'awaiting_transfer', 'paid', 'refunded']).optional(),
});

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin('orders', 'read');
    const { id } = await params;
    const order = getOrderById(Number(id));
    if (!order) throw new HttpError('Order not found', 404);
    return json({ order, history: getOrderHistory(order.id), statuses: ORDER_STATUSES });
  });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const admin = await requireAdmin('orders', 'write');
    assertSameOrigin(req);
    const { id } = await params;
    const body = schema.parse(await req.json().catch(() => ({})));
    const before = getOrderById(Number(id));
    if (!before) throw new HttpError('Order not found', 404);

    const order = updateOrderStatus(Number(id), body, admin.name);

    if (body.status && body.status !== before.status) {
      const settings = getSettings();
      const messages: Record<string, string> = {
        confirmed: 'Your order has been confirmed and is being prepared.',
        shipped: `Your order is on the way.${order.tracking_number ? ` Tracking: ${order.carrier ? `${order.carrier} ` : ''}${order.tracking_number}.` : ''}`,
        delivered: 'Your order has been delivered. Thank you for training with Gaaba Sport.',
        cancelled: 'Your order has been cancelled. Contact us if this was unexpected.',
        pending: 'Your order is pending review.',
      };
      await sendEmail({
        to: order.customer_email,
        subject: `Order ${order.order_number} — ${body.status}`,
        body: `Hi ${order.customer_name},\n\n${messages[body.status]}\n\nOrder: ${order.order_number}\nTotal: ${formatMoney(order.total, settings.brand.currency)}\n\n${settings.brand.name}\n${settings.brand.tagline}`,
      });
    }

    return json({ order, history: getOrderHistory(order.id) });
  });
}
