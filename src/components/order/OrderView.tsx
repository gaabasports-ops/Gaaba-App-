import Link from 'next/link';
import { Check, XCircle } from 'lucide-react';
import { cn, formatDate, formatMoney, mediaUrl } from '@/lib/format';
import type { Order } from '@/lib/types';

const STEPS = [
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
];

export function OrderStatusStepper({ status }: { status: string }) {
  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-3 border border-blood p-4">
        <XCircle className="h-5 w-5 text-blood" />
        <span className="font-display text-lg font-bold uppercase text-bone">Order cancelled</span>
      </div>
    );
  }
  const index = Math.max(0, STEPS.findIndex((s) => s.key === status));
  return (
    <ol className="grid grid-cols-4 gap-2 sm:gap-4">
      {STEPS.map((step, i) => {
        const done = i <= index;
        return (
          <li key={step.key} className={cn('border-t-2 pt-3', done ? 'border-blood' : 'border-ink-500')}>
            <span
              className={cn(
                'grid h-7 w-7 place-items-center font-display text-xs font-bold',
                done ? 'bg-blood text-white' : 'bg-ink-600 text-bone-400',
              )}
            >
              {i < index ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span className={cn('mt-2 block font-display text-sm font-bold uppercase sm:text-base', done ? 'text-bone' : 'text-bone-500')}>{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderView({
  order,
  history = [],
  currency,
  bankDetails,
}: {
  order: Order;
  history?: { id: number; status: string; note: string; created_at: string }[];
  currency: string;
  bankDetails?: string;
}) {
  const address = order.shipping_address || { address: '', city: '', state: '', postal_code: '', country: '' };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div className="border border-ink-600 bg-ink-800 p-6">
          <OrderStatusStepper status={order.status} />
          {order.tracking_number && (
            <p className="mt-5 border-t border-ink-600 pt-4 text-sm text-bone-300">
              Tracking: <span className="font-semibold text-bone">{order.tracking_number}</span>
              {order.carrier && ` · ${order.carrier}`}
            </p>
          )}
        </div>

        <h2 className="mt-8 font-display text-2xl font-extrabold uppercase text-bone">Items</h2>
        <ul className="mt-4 divide-y divide-bone-300 bg-bone text-ink">
          {(order.items || []).map((item) => (
            <li key={item.id} className="flex items-center gap-4 p-4">
              <img src={mediaUrl(item.image)} alt="" className="h-16 w-16 shrink-0 bg-bone-200 object-cover" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-bold uppercase leading-tight">{item.name}</p>
                <p className="text-xs text-ink-300">
                  {item.quantity} × {formatMoney(item.unit_price, currency)}
                  {item.variant && ` · ${item.variant}`}
                </p>
              </div>
              <span className="font-display text-lg font-extrabold">{formatMoney(item.line_total, currency)}</span>
            </li>
          ))}
        </ul>

        {history.length > 0 && (
          <div className="mt-8">
            <h2 className="font-display text-2xl font-extrabold uppercase text-bone">Order history</h2>
            <ul className="mt-4 space-y-3 border-l border-ink-500 pl-5">
              {history.map((entry) => (
                <li key={entry.id} className="relative">
                  <span className="absolute -left-[25px] top-1.5 h-2 w-2 bg-blood" />
                  <p className="font-display text-sm font-bold uppercase text-bone">{entry.status}</p>
                  <p className="text-xs text-bone-400">
                    {formatDate(entry.created_at, true)}
                    {entry.note && ` — ${entry.note}`}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="space-y-6 lg:col-span-5">
        <div className="border border-ink-600 bg-ink-800 p-6">
          <h2 className="font-display text-2xl font-extrabold uppercase text-bone">Summary</h2>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-bone-400">Subtotal</dt>
              <dd className="text-bone">{formatMoney(order.subtotal, currency)}</dd>
            </div>
            {order.discount_amount > 0 && (
              <div className="flex justify-between">
                <dt className="text-bone-400">Discount ({order.discount_code})</dt>
                <dd className="text-blood">−{formatMoney(order.discount_amount, currency)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-bone-400">Shipping ({order.shipping_method})</dt>
              <dd className="text-bone">{order.shipping_cost === 0 ? 'Free' : formatMoney(order.shipping_cost, currency)}</dd>
            </div>
            {order.tax > 0 && (
              <div className="flex justify-between">
                <dt className="text-bone-400">Tax</dt>
                <dd className="text-bone">{formatMoney(order.tax, currency)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-ink-600 pt-4">
              <dt className="font-display text-lg font-bold uppercase text-bone">Total</dt>
              <dd className="font-display text-2xl font-extrabold text-bone">{formatMoney(order.total, currency)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs uppercase tracking-wider text-bone-500">
            Payment: {order.payment_method.replace('_', ' ')} · {order.payment_status.replace('_', ' ')}
          </p>
          {order.payment_method === 'bank' && bankDetails && (
            <p className="mt-3 whitespace-pre-line border border-ink-500 p-3 text-xs text-bone-300">{bankDetails}</p>
          )}
        </div>

        <div className="border border-ink-600 bg-ink-800 p-6">
          <h2 className="font-display text-2xl font-extrabold uppercase text-bone">Delivery</h2>
          <div className="mt-4 space-y-1 text-sm text-bone-300">
            <p className="font-semibold text-bone">{order.customer_name}</p>
            <p>{order.customer_email}</p>
            {order.customer_phone && <p>{order.customer_phone}</p>}
            <p className="pt-2">{address.address}</p>
            <p>
              {address.city}
              {address.state ? `, ${address.state}` : ''} {address.postal_code}
            </p>
            <p>{address.country}</p>
          </div>
          {order.notes && <p className="mt-4 border-t border-ink-600 pt-3 text-sm text-bone-400">Note: {order.notes}</p>}
        </div>

        <div className="border border-ink-600 bg-ink-800 p-6 text-sm text-bone-400">
          <p>Questions about this order?</p>
          <Link href="/contact" className="mt-2 inline-block font-display font-bold uppercase tracking-wider text-bone hover:text-blood">
            Contact support →
          </Link>
        </div>
      </div>
    </div>
  );
}
