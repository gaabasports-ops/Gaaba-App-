'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Bell, ExternalLink, LogOut, Menu, X } from 'lucide-react';
import { useToast } from '@/components/Providers';
import { cn } from '@/lib/format';
import { AdminIcon } from './AdminIcons';

export interface AdminNavGroup {
  group: string;
  items: { key: string; label: string; href: string; icon: string }[];
}

export function AdminShell({
  user,
  groups,
  unread,
  children,
}: {
  user: { name: string; email: string; role: string };
  groups: AdminNavGroup[];
  unread: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { push } = useToast();
  const [open, setOpen] = useState(false);

  async function signOut() {
    await fetch('/api/auth/logout', { method: 'POST' });
    push('Signed out.', 'info');
    router.push('/admin/login');
    router.refresh();
  }

  const nav = (
    <nav className="flex h-full flex-col">
      <div className="border-b border-ink-600 px-5 py-5">
        <Link href="/admin" className="block" onClick={() => setOpen(false)}>
          <span className="font-display text-2xl font-extrabold uppercase tracking-tight text-bone">
            GAABA<span className="text-blood">.</span>ADMIN
          </span>
        </Link>
      </div>
      <div className="no-scrollbar flex-1 overflow-y-auto px-3 py-4">
        {groups.map((group) => (
          <div key={group.group} className="mb-5">
            <p className="px-3 font-display text-[11px] font-bold uppercase tracking-eyebrow text-bone-500">{group.group}</p>
            <ul className="mt-2 space-y-0.5">
              {group.items.map((item) => {
                const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2 text-sm font-medium transition-colors',
                        active ? 'bg-ink-600 text-bone' : 'text-bone-400 hover:bg-ink-700 hover:text-bone',
                      )}
                    >
                      <AdminIcon name={item.icon} className={cn('h-4 w-4', active && 'text-blood')} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-ink-600 p-4">
        <p className="truncate text-sm font-semibold text-bone">{user.name}</p>
        <p className="truncate text-xs text-bone-500">{user.email}</p>
        <p className="mt-1 font-display text-xs font-bold uppercase tracking-wider text-blood">{user.role}</p>
        <button type="button" onClick={signOut} className="btn-outline btn-sm mt-3 w-full">
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-ink text-bone">
      <aside className="hidden w-64 shrink-0 border-r border-ink-600 bg-ink-800 lg:block">
        <div className="sticky top-0 h-screen">{nav}</div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/80" onClick={() => setOpen(false)} />
          <div className="relative h-full w-72 border-r border-ink-600 bg-ink-800">{nav}</div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink-600 bg-ink/95 px-4 py-3 backdrop-blur sm:px-6">
          <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="grid h-10 w-10 place-items-center text-bone lg:hidden">
            <Menu className="h-5 w-5" />
          </button>
          <p className="hidden font-display text-sm font-bold uppercase tracking-eyebrow text-bone-400 lg:block">Store management</p>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className="btn-outline btn-sm">
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">View store</span>
            </Link>
            <Link href="/admin/notifications" aria-label="Notifications" className="relative grid h-10 w-10 place-items-center border border-ink-500 text-bone hover:border-bone">
              <Bell className="h-4 w-4" />
              {unread > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center bg-blood px-1 font-display text-[11px] font-bold text-white">
                  {unread > 99 ? '99+' : unread}
                </span>
              )}
            </Link>
          </div>
        </header>
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export function AdminModal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/85 p-3 sm:p-6">
      <div className="my-6 w-full max-w-3xl border border-ink-500 bg-ink-800 shadow-card">
        <div className="flex items-center justify-between border-b border-ink-600 px-5 py-4">
          <h2 className="font-display text-2xl font-extrabold uppercase text-bone">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center text-bone-400 hover:text-blood">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
