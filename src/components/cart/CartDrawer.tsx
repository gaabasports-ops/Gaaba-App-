'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { useCart } from './CartContext';
import { formatMoney, mediaUrl } from '@/lib/format';
import { useToast } from '@/components/Providers';

export function CartDrawer({ currency }: { currency: string }) {
  const { lines, subtotal, count, drawerOpen, setDrawerOpen, updateQuantity, removeLine } = useCart();
  const { push } = useToast();
  const pathname = usePathname();

  if (!drawerOpen) return null;
  const hideCheckout = pathname === '/checkout' || pathname === '/cart';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/70 backdrop-blur-sm" onClick={() => setDrawerOpen(false)}>
      <aside
        aria-label="Shopping cart"
        className="flex h-full w-full max-w-md flex-col border-l border-ink-600 bg-ink"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-ink-600 px-5 py-4">
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
            Your Bag <span className="text-bone-400">({count})</span>
          </h2>
          <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close cart" className="grid h-9 w-9 place-items-center text-bone hover:text-blood">
            <X className="h-5 w-5" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
            <p className="font-display text-2xl font-bold uppercase text-bone-300">Your bag is empty</p>
            <p className="text-sm text-bone-400">Gear up for the next round.</p>
            <Link href="/shop" onClick={() => setDrawerOpen(false)} className="btn-primary btn-md">
              Shop The Collection
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-ink-600 overflow-y-auto px-5">
              {lines.map((line) => (
                <li key={line.key} className="flex gap-4 py-4">
                  <img src={mediaUrl(line.image)} alt="" className="h-20 w-20 shrink-0 bg-bone-200 object-cover" />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={line.type === 'bundle' ? '/build-your-kit' : `/product/${line.slug}`}
                      onClick={() => setDrawerOpen(false)}
                      className="font-display text-lg font-bold uppercase leading-tight text-bone hover:text-blood"
                    >
                      {line.name}
                    </Link>
                    {line.variant && <p className="mt-0.5 text-xs text-bone-400">{line.variant}</p>}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center border border-ink-500">
                        <button
                          type="button"
                          onClick={() => updateQuantity(line.key, line.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="h-8 w-8 text-bone hover:bg-ink-700"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-sm">{line.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(line.key, line.quantity + 1)}
                          aria-label="Increase quantity"
                          className="h-8 w-8 text-bone hover:bg-ink-700"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-display text-lg font-bold">{formatMoney(line.unitPrice * line.quantity, currency)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removeLine(line.key);
                      push('Removed from your bag.', 'info');
                    }}
                    aria-label={`Remove ${line.name}`}
                    className="self-start text-bone-500 hover:text-blood"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="border-t border-ink-600 p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-display text-sm font-bold uppercase tracking-wider text-bone-400">Subtotal</span>
                <span className="font-display text-2xl font-extrabold">{formatMoney(subtotal, currency)}</span>
              </div>
              <p className="mb-4 text-xs text-bone-400">Shipping and promo codes are applied at checkout.</p>
              <div className="grid gap-2">
                <Link href="/checkout" onClick={() => setDrawerOpen(false)} className="btn-primary btn-md w-full">
                  Checkout
                </Link>
                {!hideCheckout && (
                  <Link href="/cart" onClick={() => setDrawerOpen(false)} className="btn-outline btn-md w-full">
                    View Bag
                  </Link>
                )}
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
