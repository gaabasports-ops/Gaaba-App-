import type { Metadata } from 'next';
import { OrderLookup } from '@/components/order/OrderLookup';

export const metadata: Metadata = { title: 'Track Your Order' };

export default function TrackOrderPage() {
  return (
    <div className="shell py-16 lg:py-24">
      <div className="mx-auto mb-10 max-w-md">
        <p className="eyebrow">Support</p>
        <h1 className="display-lg mt-2 text-bone">Track Your Order</h1>
      </div>
      <OrderLookup />
    </div>
  );
}
