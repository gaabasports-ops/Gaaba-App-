import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { OrderLookup } from '@/components/order/OrderLookup';
import { OrderView } from '@/components/order/OrderView';
import { getCustomer } from '@/lib/auth';
import { getOrderByNumber, getOrderHistory } from '@/lib/data/orders';
import { formatDate } from '@/lib/format';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Order Confirmation' };

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { orderNumber } = await params;
  const sp = await searchParams;
  const token = typeof sp.token === 'string' ? sp.token : '';
  const email = typeof sp.email === 'string' ? sp.email : '';

  const order = getOrderByNumber(orderNumber);
  if (!order) notFound();

  const customer = await getCustomer();
  const authorised =
    (token && token === order.access_token) ||
    (email && email.toLowerCase() === order.customer_email.toLowerCase()) ||
    (customer && customer.id === order.customer_id);

  if (!authorised) {
    return (
      <div className="shell py-16">
        <OrderLookup orderNumber={orderNumber} title="Confirm your email" />
      </div>
    );
  }

  const settings = getSettings();
  const history = getOrderHistory(order.id);

  return (
    <div className="shell py-10 lg:py-16">
      <p className="eyebrow">Order confirmation</p>
      <h1 className="display-lg mt-2 text-bone">Thank you, {order.customer_name.split(' ')[0]}</h1>
      <p className="mt-3 text-bone-400">
        Order <span className="font-semibold text-bone">{order.order_number}</span> was placed on {formatDate(order.created_at, true)}. A confirmation has been
        sent to {order.customer_email}.
      </p>
      <div className="mt-10">
        <OrderView order={order} history={history} currency={settings.brand.currency} bankDetails={settings.payment.bank_details} />
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/shop" className="btn-primary btn-md">
          Continue shopping
        </Link>
        <Link href="/track-order" className="btn-outline btn-md">
          Track another order
        </Link>
      </div>
    </div>
  );
}
