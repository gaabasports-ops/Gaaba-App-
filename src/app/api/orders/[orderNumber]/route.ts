import { getCustomer } from '@/lib/auth';
import { getOrderByNumber, getOrderHistory } from '@/lib/data/orders';
import { handle, HttpError, json } from '@/lib/http';

export async function GET(req: Request, { params }: { params: Promise<{ orderNumber: string }> }) {
  return handle(async () => {
    const { orderNumber } = await params;
    const sp = new URL(req.url).searchParams;
    const order = getOrderByNumber(orderNumber);
    if (!order) throw new HttpError('We could not find that order.', 404);

    const token = sp.get('token') || '';
    const email = (sp.get('email') || '').trim().toLowerCase();
    const customer = await getCustomer();
    const authorised =
      (token && token === order.access_token) ||
      (email && email === order.customer_email.toLowerCase()) ||
      (customer && customer.id === order.customer_id);

    if (!authorised) throw new HttpError('Enter the email address used for this order to view it.', 401);

    const { access_token: _hidden, ...safe } = order;
    void _hidden;
    return json({ order: safe, history: getOrderHistory(order.id) });
  });
}
