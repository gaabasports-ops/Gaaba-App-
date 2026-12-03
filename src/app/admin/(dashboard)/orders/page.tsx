'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { formatDate, formatMoney } from '@/lib/format';

type Row = Record<string, unknown>;
type ListData = { items: Row[]; total: number; page: number; pageSize: number; pages: number };

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const STATUS_STYLE: Record<string, string> = {
  pending: 'bg-ink-500 text-bone',
  confirmed: 'bg-ink-500 text-bone',
  shipped: 'bg-bone text-ink',
  delivered: 'bg-ink-600 text-bone',
  cancelled: 'bg-blood text-white',
};

export default function AdminOrdersPage() {
  const [data, setData] = useState<ListData>({ items: [], total: 0, page: 1, pageSize: 20, pages: 1 });
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [currency, setCurrency] = useState('USD');

  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const sp = new URLSearchParams({ page: String(page), pageSize: '20' });
    if (q) sp.set('q', q);
    if (status) sp.set('status', status);
    fetch(`/api/admin/orders?${sp.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && d.items) setData(d);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [q, status, page]);

  useEffect(() => {
    fetch('/api/admin/overview')
      .then((r) => r.json())
      .then((d) => d.currency && setCurrency(d.currency))
      .catch(() => undefined);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Sales</p>
        <h1 className="display-lg mt-1 text-bone">Orders</h1>
        <p className="mt-2 max-w-2xl text-sm text-bone-400">Open an order to update its status, payment, tracking number and notes.</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-bone-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search order number, customer or email…" className="input pl-10" />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="input sm:w-48"
          aria-label="Status"
        >
          <option value="">Status: All</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="border border-ink-600 bg-ink-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink-600 font-display text-xs uppercase tracking-wider text-bone-500">
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-ink-600 ${loading ? 'opacity-50' : ''}`}>
              {data.items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-bone-500">
                    No orders found.
                  </td>
                </tr>
              )}
              {data.items.map((order) => (
                <tr key={String(order.id)} className="hover:bg-ink-700/50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/orders/${order.id}`} className="font-semibold text-bone hover:text-blood">
                      {String(order.order_number)}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span className="block text-bone">{String(order.customer_name)}</span>
                    <span className="text-xs text-bone-500">{String(order.customer_email)}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-bone-400">{formatDate(String(order.created_at), true)}</td>
                  <td className="px-4 py-3 text-bone-400">
                    {String(order.payment_method).replace('_', ' ')} · {String(order.payment_status).replace('_', ' ')}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 font-display text-xs font-bold uppercase tracking-wider ${STATUS_STYLE[String(order.status)] || 'bg-ink-600 text-bone'}`}>
                      {String(order.status)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-bone">{formatMoney(Number(order.total) || 0, currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-ink-600 px-4 py-3 text-sm text-bone-400">
          <span>
            {data.total} order{data.total === 1 ? '' : 's'} · page {data.page} of {data.pages}
          </span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="grid h-9 w-9 place-items-center border border-ink-500 text-bone hover:border-bone disabled:opacity-40">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)} className="grid h-9 w-9 place-items-center border border-ink-500 text-bone hover:border-bone disabled:opacity-40">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
