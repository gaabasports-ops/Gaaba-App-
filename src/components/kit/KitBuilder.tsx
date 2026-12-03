'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useCart } from '@/components/cart/CartContext';
import { useToast } from '@/components/Providers';
import { cn, formatMoney, mediaUrl } from '@/lib/format';
import type { BundleWithProducts, KitLevel } from '@/lib/types';

export function KitBuilder({
  levels,
  bundles,
  currency,
  initialLevel,
}: {
  levels: KitLevel[];
  bundles: BundleWithProducts[];
  currency: string;
  initialLevel?: string;
}) {
  const [level, setLevel] = useState(() => levels.find((l) => l.slug === initialLevel)?.slug || levels[0]?.slug || '');
  const { addBundle, setDrawerOpen } = useCart();
  const { push } = useToast();

  const active = levels.find((l) => l.slug === level);
  const matches = bundles.filter((b) => b.level === level);

  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="grid h-8 w-8 place-items-center bg-blood font-display text-sm font-extrabold text-white">1</span>
        <h2 className="font-display text-2xl font-extrabold uppercase text-bone">Choose your level</h2>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {levels.map((item) => {
          const selected = item.slug === level;
          return (
            <button
              key={item.slug}
              type="button"
              onClick={() => setLevel(item.slug)}
              aria-pressed={selected}
              className={cn(
                'flex flex-col justify-between border p-5 text-left transition-colors',
                selected ? 'border-blood bg-ink-800' : 'border-ink-600 bg-ink hover:border-bone-400',
              )}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl font-extrabold uppercase text-bone">{item.name}</span>
                  {selected && (
                    <span className="grid h-6 w-6 place-items-center bg-blood text-white">
                      <Check className="h-4 w-4" />
                    </span>
                  )}
                </div>
                <p className="mt-1 font-display text-xs font-bold uppercase tracking-eyebrow text-blood">{item.tagline}</p>
                <p className="mt-3 text-sm leading-relaxed text-bone-400">{item.description}</p>
              </div>
              <span className="mt-5 font-display text-xs font-bold uppercase tracking-wider text-bone-500">
                {bundles.filter((b) => b.level === item.slug).length} bundle{bundles.filter((b) => b.level === item.slug).length === 1 ? '' : 's'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-12 flex items-center gap-3">
        <span className="grid h-8 w-8 place-items-center bg-blood font-display text-sm font-extrabold text-white">2</span>
        <h2 className="font-display text-2xl font-extrabold uppercase text-bone">
          Your recommended kit{active ? ` — ${active.name}` : ''}
        </h2>
      </div>

      {matches.length === 0 ? (
        <div className="mt-6 border border-ink-600 bg-ink-800 p-8">
          <p className="font-display text-xl font-bold uppercase text-bone">No bundles for this level yet</p>
          <p className="mt-2 text-sm text-bone-400">Build your own kit from the full range instead.</p>
          <Link href="/shop" className="btn-primary btn-md mt-5">
            Browse all products
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {matches.map((bundle) => (
            <article key={bundle.id} className="grid border border-ink-600 bg-ink-800 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <img
                  src={mediaUrl(bundle.image || bundle.products[0]?.product.images[0])}
                  alt={bundle.name}
                  className="h-full w-full bg-bone object-contain"
                />
              </div>
              <div className="p-6 lg:col-span-5">
                <p className="eyebrow">
                  {active?.name} · {bundle.discipline}
                </p>
                <h3 className="display-md mt-2 text-bone">{bundle.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-bone-400">{bundle.description}</p>
                <ul className="mt-5 divide-y divide-ink-600 border-y border-ink-600">
                  {bundle.products.map(({ product, quantity }) => (
                    <li key={product.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <Link href={`/product/${product.slug}`} className="text-bone hover:text-blood">
                        {quantity} × {product.name}
                      </Link>
                      <span className="shrink-0 text-bone-400">{formatMoney((product.sale_price ?? product.price) * quantity, currency)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col justify-center border-t border-ink-600 bg-ink p-6 lg:col-span-3 lg:border-l lg:border-t-0">
                <p className="font-display text-xs font-bold uppercase tracking-eyebrow text-bone-500">Bundle price</p>
                <p className="mt-1 font-display text-4xl font-extrabold text-bone">{formatMoney(bundle.bundle_price, currency)}</p>
                {bundle.savings > 0 && (
                  <p className="mt-2 text-sm text-bone-400">
                    <span className="line-through">{formatMoney(bundle.compare_at_price, currency)}</span>{' '}
                    <span className="font-semibold text-blood">Save {formatMoney(bundle.savings, currency)}</span>
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    addBundle({
                      bundleId: bundle.id,
                      slug: bundle.slug,
                      name: bundle.name,
                      image: bundle.image || bundle.products[0]?.product.images[0] || '',
                      price: bundle.bundle_price,
                    });
                    push(`${bundle.name} added to your bag.`);
                    setDrawerOpen(true);
                  }}
                  className="btn-primary btn-md mt-6 w-full"
                >
                  Add Bundle
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="mt-12 border border-ink-600 bg-ink-800 p-6 sm:p-8">
        <h3 className="font-display text-xl font-bold uppercase text-bone">Prefer to choose everything yourself?</h3>
        <p className="mt-2 text-sm text-bone-400">Browse the full range and build your own bag.</p>
        <Link href="/shop" className="btn-outline btn-sm mt-5">
          Shop all products
        </Link>
      </div>
    </div>
  );
}
