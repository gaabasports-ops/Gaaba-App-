import { requireCustomer } from '@/lib/auth';
import { listCustomerOrders } from '@/lib/data/orders';
import { handle, json } from '@/lib/http';

export async function GET() {
  return handle(async () => {
    const customer = await requireCustomer();
    const orders = listCustomerOrders(customer.id).map(({ access_token: _token, ...order }) => {
      void _token;
      return order;
    });
    return json({ orders });
  });
}
