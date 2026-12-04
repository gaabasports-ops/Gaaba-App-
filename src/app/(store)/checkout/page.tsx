import type { Metadata } from 'next';
import { CheckoutClient } from '@/components/checkout/CheckoutClient';
import { getCustomer } from '@/lib/auth';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Checkout' };

export default async function CheckoutPage() {
  const settings = getSettings();
  const customer = await getCustomer();
  return (
    <div className="bg-ink">
      <CheckoutClient
        currency={settings.brand.currency}
        shipping={settings.shipping}
        payment={settings.payment}
        taxRate={Number(settings.system.tax_rate || 0)}
        customer={customer}
        defaultCountry={settings.contact.country}
      />
    </div>
  );
}
