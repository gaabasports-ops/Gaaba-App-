'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function OrderLookup({ orderNumber, title = 'View your order' }: { orderNumber?: string; title?: string }) {
  const router = useRouter();
  const [number, setNumber] = useState(orderNumber || '');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(number.trim())}?email=${encodeURIComponent(email.trim())}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'We could not find that order. Check the order number and email.');
        setLoading(false);
        return;
      }
      router.push(`/order/${encodeURIComponent(number.trim())}?email=${encodeURIComponent(email.trim())}`);
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-md border border-ink-600 bg-ink-800 p-6 sm:p-8">
      <h1 className="display-md text-bone">{title}</h1>
      <p className="mt-2 text-sm text-bone-400">Enter the order number and the email used at checkout.</p>
      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="lookup-number" className="label">
            Order number
          </label>
          <input
            id="lookup-number"
            required
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="GB-2612-ABCD"
            readOnly={Boolean(orderNumber)}
            className="input uppercase"
          />
        </div>
        <div>
          <label htmlFor="lookup-email" className="label">
            Email
          </label>
          <input id="lookup-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
        </div>
        {error && <p className="border border-blood bg-ink p-3 text-sm text-bone">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary btn-md w-full">
          {loading ? 'Checking…' : 'View Order'}
        </button>
      </div>
    </form>
  );
}
