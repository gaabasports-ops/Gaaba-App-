'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CheckCheck } from 'lucide-react';
import { useToast } from '@/components/Providers';
import { cn, formatDate } from '@/lib/format';

type Item = { id: number; type: string; title: string; message: string; link: string; is_read: number; created_at: string };

export default function AdminNotificationsPage() {
  const { push } = useToast();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch('/api/admin/notifications')
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  async function mark(body: { id?: number; all?: boolean }) {
    const res = await fetch('/api/admin/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      push(body.all ? 'All notifications marked as read.' : 'Notification marked as read.');
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">System</p>
          <h1 className="display-lg mt-1 text-bone">Notifications</h1>
          <p className="mt-2 text-sm text-bone-400">New orders, low inventory, reviews and messages.</p>
        </div>
        <button type="button" onClick={() => mark({ all: true })} className="btn-outline btn-sm self-start sm:self-auto">
          <CheckCheck className="h-4 w-4" />
          Mark all read
        </button>
      </div>

      <ul className="divide-y divide-ink-600 border border-ink-600 bg-ink-800">
        {loading && <li className="p-8 text-center text-bone-500">Loading…</li>}
        {!loading && items.length === 0 && <li className="p-8 text-center text-bone-500">No notifications yet.</li>}
        {items.map((item) => (
          <li key={item.id} className={cn('flex items-start justify-between gap-4 p-4', item.is_read ? 'opacity-60' : 'bg-ink-700/40')}>
            <div className="min-w-0">
              <p className="flex items-center gap-2 font-display text-lg font-bold uppercase text-bone">
                {!item.is_read && <span className="h-2 w-2 bg-blood" />}
                {item.title}
              </p>
              <p className="mt-1 text-sm text-bone-300">{item.message}</p>
              <p className="mt-1 text-xs text-bone-500">{formatDate(item.created_at, true)}</p>
              {item.link && (
                <Link href={item.link} className="mt-2 inline-block font-display text-xs font-bold uppercase tracking-wider text-bone hover:text-blood">
                  Open →
                </Link>
              )}
            </div>
            {!item.is_read && (
              <button type="button" onClick={() => mark({ id: item.id })} className="btn-outline btn-sm shrink-0">
                Mark read
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
