'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useToast } from '@/components/Providers';
import { OrderView } from '@/components/order/OrderView';
import type { Order } from '@/lib/types';

type History = { id: number; status: string; note: string; created_at: string };

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { push } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [history, setHistory] = useState<History[]>([]);
  const [currency, setCurrency] = useState('USD');
  const [form, setForm] = useState({ status: 'pending', payment_status: 'unpaid', tracking_number: '', carrier: '', notes: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/admin/orders/${params.id}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Order not found');
        return d;
      })
      .then((d) => {
        setOrder(d.order);
        setHistory(d.history || []);
        setForm({
          status: d.order.status,
          payment_status: d.order.payment_status,
          tracking_number: d.order.tracking_number || '',
          carrier: d.order.carrier || '',
          notes: d.order.notes || '',
        });
      })
      .catch((err: Error) => setError(err.message));
    fetch('/api/admin/overview')
      .then((r) => r.json())
      .then((d) => d.currency && setCurrency(d.currency))
      .catch(() => undefined);
  }, [params.id]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch(`/api/admin/orders/${params.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      push(data.error || 'Could not update the order.', 'error');
      return;
    }
    setOrder(data.order);
    setHistory(data.history || []);
    push('Order updated.');
  }

  if (error) {
    return (
      <div className="py-16 text-center">
        <p className="font-display text-2xl font-bold uppercase text-bone">{error}</p>
        <Link href="/admin/orders" className="btn-outline btn-sm mt-6">
          Back to orders
        </Link>
      </div>
    );
  }
  if (!order) return <p className="py-16 text-center text-bone-400">Loading order…</p>;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/orders" className="inline-flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-bone-400 hover:text-blood">
          <ArrowLeft className="h-4 w-4" />
          All orders
        </Link>
        <h1 className="display-lg mt-3 text-bone">{order.order_number}</h1>
      </div>

      <form onSubmit={save} className="border border-ink-600 bg-ink-800 p-5">
        <h2 className="font-display text-xl font-bold uppercase text-bone">Fulfilment</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="o-status" className="label">
              Order status
            </label>
            <select id="o-status" className="input" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}>
              {['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="o-payment" className="label">
              Payment status
            </label>
            <select id="o-payment" className="input" value={form.payment_status} onChange={(e) => setForm((p) => ({ ...p, payment_status: e.target.value }))}>
              {['unpaid', 'awaiting_transfer', 'paid', 'refunded'].map((s) => (
                <option key={s} value={s}>
                  {s.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="o-carrier" className="label">
              Carrier
            </label>
            <input id="o-carrier" className="input" value={form.carrier} onChange={(e) => setForm((p) => ({ ...p, carrier: e.target.value }))} placeholder="DHL, TCS…" />
          </div>
          <div>
            <label htmlFor="o-tracking" className="label">
              Tracking number
            </label>
            <input id="o-tracking" className="input" value={form.tracking_number} onChange={(e) => setForm((p) => ({ ...p, tracking_number: e.target.value }))} />
          </div>
          <div>
            <label htmlFor="o-notes" className="label">
              Internal notes
            </label>
            <input id="o-notes" className="input" value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-xs text-bone-500">Status changes email the customer and are recorded in the order history.</p>
          <button type="submit" disabled={saving} className="btn-primary btn-sm">
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>

      <OrderView order={order} history={history} currency={currency} />
    </div>
  );
}
