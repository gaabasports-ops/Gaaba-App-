import type { Metadata } from 'next';
import { CartClient } from '@/components/cart/CartClient';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Your Bag' };

export default function CartPage() {
  const settings = getSettings();
  return (
    <div className="bg-ink">
      <CartClient
        currency={settings.brand.currency}
        freeThreshold={settings.shipping.free_threshold}
        standardRate={settings.shipping.standard_rate}
      />
    </div>
  );
}
