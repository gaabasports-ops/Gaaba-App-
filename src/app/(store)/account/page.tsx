import type { Metadata } from 'next';
import { AccountClient } from '@/components/account/AccountClient';
import { AuthClient } from '@/components/account/AuthClient';
import { getCustomer } from '@/lib/auth';
import { listCustomerOrders } from '@/lib/data/orders';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'My Account' };

export default async function AccountPage() {
  const customer = await getCustomer();
  const settings = getSettings();

  if (!customer) {
    return (
      <div className="shell py-12 lg:py-20">
        <div className="mx-auto mb-10 max-w-md">
          <p className="eyebrow">Account</p>
          <h1 className="display-lg mt-2 text-bone">Welcome back</h1>
          <p className="mt-3 text-bone-400">Sign in to see your orders, saved addresses and wishlist.</p>
        </div>
        <AuthClient />
      </div>
    );
  }

  const orders = listCustomerOrders(customer.id);
  return (
    <div className="shell py-10 lg:py-16">
      <AccountClient customer={customer} orders={orders} currency={settings.brand.currency} />
    </div>
  );
}
