'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LogOut, Package, Shield, User } from 'lucide-react';
import { useToast } from '@/components/Providers';
import { cn, formatDate, formatMoney } from '@/lib/format';
import type { Customer, Order } from '@/lib/types';

export function AccountClient({ customer, orders, currency }: { customer: Customer; orders: Order[]; currency: string }) {
  const router = useRouter();
  const { push } = useToast();
  const [tab, setTab] = useState<'profile' | 'orders' | 'security'>('orders');
  const [profile, setProfile] = useState({
    name: customer.name,
    email: customer.email,
    phone: customer.phone || '',
    address: customer.address || '',
    city: customer.city || '',
    state: customer.state || '',
    postal_code: customer.postal_code || '',
    country: customer.country || '',
  });
  const [passwords, setPasswords] = useState({ current_password: '', new_password: '' });
  const [loading, setLoading] = useState(false);

  const update = (key: keyof typeof profile) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setProfile((prev) => ({ ...prev, [key]: e.target.value }));

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/account/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    });
    const data = await res.json();
    setLoading(false);
    push(res.ok ? data.message || 'Profile updated.' : data.error || 'Could not update your profile.', res.ok ? 'success' : 'error');
    if (res.ok) router.refresh();
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/account/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(passwords),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      push('Password updated. Please sign in again.');
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/account');
      router.refresh();
    } else {
      push(data.error || 'Could not update your password.', 'error');
    }
  }

  async function signOut() {
    await fetch('/api/auth/logout', { method: 'POST' });
    push('Signed out.', 'info');
    router.push('/');
    router.refresh();
  }

  const tabs = [
    { key: 'orders', label: 'Orders', Icon: Package },
    { key: 'profile', label: 'Profile', Icon: User },
    { key: 'security', label: 'Security', Icon: Shield },
  ] as const;

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Account</p>
          <h1 className="display-lg mt-2 text-bone">{customer.name}</h1>
          <p className="mt-2 text-bone-400">{customer.email}</p>
        </div>
        <button type="button" onClick={signOut} className="btn-outline btn-sm self-start sm:self-auto">
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>

      <div className="mt-8 flex gap-2 border-b border-ink-600">
        {tabs.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={cn(
              'flex items-center gap-2 px-4 py-3 font-display text-base font-bold uppercase tracking-wider transition-colors',
              tab === key ? 'border-b-2 border-blood text-bone' : 'text-bone-500 hover:text-bone',
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="mt-8">
          {orders.length === 0 ? (
            <div className="border border-ink-600 bg-ink-800 p-10 text-center">
              <p className="font-display text-xl font-bold uppercase text-bone">No orders yet</p>
              <Link href="/shop" className="btn-primary btn-md mt-5">
                Shop The Collection
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {orders.map((order) => (
                <li key={order.id} className="border border-ink-600 bg-ink-800 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-display text-xl font-bold uppercase text-bone">{order.order_number}</p>
                      <p className="text-xs text-bone-400">{formatDate(order.created_at, true)}</p>
                    </div>
                    <span
                      className={cn(
                        'px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider',
                        order.status === 'cancelled' ? 'bg-blood text-white' : 'bg-ink-500 text-bone',
                      )}
                    >
                      {order.status}
                    </span>
                  </div>
                  <ul className="mt-4 space-y-1 text-sm text-bone-300">
                    {(order.items || []).map((item) => (
                      <li key={item.id}>
                        {item.quantity} × {item.name}
                        {item.variant && item.variant !== 'Bundle' ? ` (${item.variant})` : ''}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ink-600 pt-4">
                    <span className="font-display text-xl font-extrabold text-bone">{formatMoney(order.total, currency)}</span>
                    <Link href={`/order/${order.order_number}?email=${encodeURIComponent(order.customer_email)}`} className="btn-outline btn-sm">
                      View order
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={saveProfile} className="mt-8 max-w-2xl border border-ink-600 bg-ink-800 p-6">
          <h2 className="font-display text-2xl font-extrabold uppercase text-bone">Profile &amp; default address</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {(
              [
                ['name', 'Full name'],
                ['email', 'Email'],
                ['phone', 'Phone'],
                ['address', 'Street address'],
                ['city', 'City'],
                ['state', 'State / Province'],
                ['postal_code', 'Postal code'],
                ['country', 'Country'],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className={key === 'address' ? 'sm:col-span-2' : ''}>
                <label htmlFor={`p-${key}`} className="label">
                  {label}
                </label>
                <input id={`p-${key}`} value={profile[key]} onChange={update(key)} className="input" type={key === 'email' ? 'email' : 'text'} />
              </div>
            ))}
          </div>
          <button type="submit" disabled={loading} className="btn-primary btn-md mt-6">
            {loading ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      )}

      {tab === 'security' && (
        <form onSubmit={savePassword} className="mt-8 max-w-md border border-ink-600 bg-ink-800 p-6">
          <h2 className="font-display text-2xl font-extrabold uppercase text-bone">Change password</h2>
          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="s-current" className="label">
                Current password
              </label>
              <input
                id="s-current"
                type="password"
                required
                value={passwords.current_password}
                onChange={(e) => setPasswords((p) => ({ ...p, current_password: e.target.value }))}
                className="input"
                autoComplete="current-password"
              />
            </div>
            <div>
              <label htmlFor="s-new" className="label">
                New password
              </label>
              <input
                id="s-new"
                type="password"
                required
                minLength={8}
                value={passwords.new_password}
                onChange={(e) => setPasswords((p) => ({ ...p, new_password: e.target.value }))}
                className="input"
                autoComplete="new-password"
              />
              <p className="mt-1 text-xs text-bone-500">At least 8 characters. You will be signed out afterwards.</p>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary btn-md mt-6">
            {loading ? 'Updating…' : 'Update password'}
          </button>
        </form>
      )}
    </div>
  );
}
