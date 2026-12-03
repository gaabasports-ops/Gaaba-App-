'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '@/components/cart/CartContext';
import { useToast } from '@/components/Providers';
import { formatMoney, mediaUrl } from '@/lib/format';

export function CartClient({
  currency,
  freeThreshold,
  standardRate,
}: {
  currency: string;
  freeThreshold: number;
  standardRate: number;
}) {
  const { lines, subtotal, discount, total, promo, promoValid, updateQuantity, removeLine, applyPromo, removePromo, count } = useCart();
  const { push } = useToast();
  const [mounted, setMounted] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="shell py-20 text-center text-bone-400">Loading your bag…</div>;
  }

  if (lines.length === 0) {
    return (
      <div className="shell py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-ink-500" />
        <h1 className="display-lg mt-6 text-bone">Your bag is empty</h1>
        <p className="mt-3 text-bone-400">Gear up for the next round.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="btn-primary btn-lg">
            Shop The Collection
          </Link>
          <Link href="/build-your-kit" className="btn-outline btn-lg">
            Build Your Kit
          </Link>
        </div>
      </div>
    );
  }

  const remaining = Math.max(0, freeThreshold - subtotal);
  const progress = Math.min(100, (subtotal / freeThreshold) * 100);
  const shipping = subtotal >= freeThreshold ? 0 : standardRate;

  async function apply(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    const result = await applyPromo(code);
    setBusy(false);
    if (result.ok) {
      push(`Code ${code.toUpperCase()} applied.`);
      setCode('');
    } else {
      push(result.error || 'Invalid code.', 'error');
    }
  }

  return (
    <div className="shell py-10 lg:py-16">
      <p className="eyebrow">Cart</p>
      <h1 className="display-lg mt-2 text-bone">Your Bag ({count})</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="mb-6 border border-ink-600 bg-ink-800 p-4">
            <p className="text-sm text-bone-300">
              {remaining > 0 ? (
                <>
                  Add <span className="font-semibold text-bone">{formatMoney(remaining, currency)}</span> more for free shipping.
                </>
              ) : (
                <span className="font-semibold text-bone">You have unlocked free shipping.</span>
              )}
            </p>
            <div className="mt-3 h-1 w-full bg-ink-600">
              <div className="h-1 bg-blood transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <ul className="divide-y divide-bone-300 bg-bone text-ink">
            {lines.map((line) => (
              <li key={line.key} className="flex gap-4 p-4 sm:p-5">
                <img src={mediaUrl(line.image)} alt="" className="h-24 w-24 shrink-0 bg-bone-200 object-cover sm:h-28 sm:w-28" />
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link
                        href={line.type === 'bundle' ? '/build-your-kit' : `/product/${line.slug}`}
                        className="font-display text-xl font-bold uppercase leading-tight hover:text-blood"
                      >
                        {line.name}
                      </Link>
                      {line.variant && <p className="mt-0.5 text-xs text-ink-300">{line.variant}</p>}
                      <p className="mt-1 text-xs text-ink-300">{formatMoney(line.unitPrice, currency)} each</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        removeLine(line.key);
                        push('Removed from your bag.', 'info');
                      }}
                      aria-label={`Remove ${line.name}`}
                      className="text-ink-300 hover:text-blood"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center border border-ink">
                      <button type="button" onClick={() => updateQuantity(line.key, line.quantity - 1)} aria-label="Decrease quantity" className="h-9 w-9 hover:bg-bone-200">
                        −
                      </button>
                      <span className="w-9 text-center text-sm font-semibold">{line.quantity}</span>
                      <button type="button" onClick={() => updateQuantity(line.key, line.quantity + 1)} aria-label="Increase quantity" className="h-9 w-9 hover:bg-bone-200">
                        +
                      </button>
                    </div>
                    <span className="font-display text-xl font-extrabold">{formatMoney(line.unitPrice * line.quantity, currency)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-4">
          <div className="border border-ink-600 bg-ink-800 p-6">
            <h2 className="font-display text-2xl font-extrabold uppercase text-bone">Order Summary</h2>

            <form onSubmit={apply} className="mt-5">
              <label htmlFor="promo" className="label">
                Promo code
              </label>
              <div className="flex gap-2">
                <input id="promo" value={code} onChange={(e) => setCode(e.target.value)} placeholder="FIGHT10" className="input px-3 py-2 uppercase" />
                <button type="submit" disabled={busy} className="btn-outline btn-sm">
                  {busy ? '…' : 'Apply'}
                </button>
              </div>
              {promo && (
                <div className="mt-3 flex items-center justify-between border border-ink-500 px-3 py-2 text-xs">
                  <span className={promoValid ? 'text-bone' : 'text-bone-500'}>
                    {promo.code}
                    {!promoValid && ` — minimum ${formatMoney(promo.min_order, currency)}`}
                  </span>
                  <button type="button" onClick={removePromo} className="text-blood hover:underline">
                    Remove
                  </button>
                </div>
              )}
            </form>

            <dl className="mt-6 space-y-3 border-t border-ink-600 pt-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-bone-400">Subtotal</dt>
                <dd className="text-bone">{formatMoney(subtotal, currency)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-bone-400">Discount ({promo?.code})</dt>
                  <dd className="text-blood">−{formatMoney(discount, currency)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-bone-400">Estimated shipping</dt>
                <dd className="text-bone">{shipping === 0 ? 'Free' : formatMoney(shipping, currency)}</dd>
              </div>
              <div className="flex justify-between border-t border-ink-600 pt-4">
                <dt className="font-display text-lg font-bold uppercase text-bone">Total</dt>
                <dd className="font-display text-2xl font-extrabold text-bone">{formatMoney(total + shipping, currency)}</dd>
              </div>
            </dl>

            <Link href="/checkout" className="btn-primary btn-lg mt-6 w-full">
              Checkout
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/shop" className="btn-outline btn-md mt-3 w-full">
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
