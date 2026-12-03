'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { cn } from '@/lib/format';

export interface ShopFilterState {
  category?: string;
  q?: string;
  size?: string;
  color?: string;
  min?: string;
  max?: string;
  sale?: boolean;
  stock?: boolean;
  sort?: string;
}

export function ShopFilters({
  facets,
  categories,
  current,
}: {
  facets: { sizes: string[]; colors: string[]; priceRange: { min: number; max: number } };
  categories: { slug: string; name: string }[];
  current: ShopFilterState;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [min, setMin] = useState(current.min || '');
  const [max, setMax] = useState(current.max || '');

  function apply(patch: Partial<ShopFilterState>) {
    const next: Record<string, string | undefined> = {
      category: current.category,
      q: current.q,
      size: current.size,
      color: current.color,
      min: current.min,
      max: current.max,
      sale: current.sale ? '1' : undefined,
      stock: current.stock ? '1' : undefined,
      sort: current.sort,
      ...Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, v === false || v === '' ? undefined : String(v)])),
    };
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) if (value) params.set(key, value);
    router.push(`/shop${params.toString() ? `?${params.toString()}` : ''}`);
  }

  const activeCount = [current.category, current.size, current.color, current.min, current.max, current.sale, current.stock].filter(Boolean).length;

  const panel = (
    <div className="space-y-7">
      <div>
        <h3 className="eyebrow mb-3">Category</h3>
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => apply({ category: '' })}
              className={cn('w-full py-1.5 text-left text-sm transition-colors', !current.category ? 'font-semibold text-blood' : 'text-bone-300 hover:text-bone')}
            >
              All products
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.slug}>
              <button
                type="button"
                onClick={() => apply({ category: cat.slug })}
                className={cn('w-full py-1.5 text-left text-sm transition-colors', current.category === cat.slug ? 'font-semibold text-blood' : 'text-bone-300 hover:text-bone')}
              >
                {cat.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {facets.sizes.length > 0 && (
        <div>
          <h3 className="eyebrow mb-3">Size</h3>
          <div className="flex flex-wrap gap-2">
            {facets.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => apply({ size: current.size === size ? '' : size })}
                className={cn(
                  'border px-3 py-1.5 font-display text-sm font-bold uppercase tracking-wider transition-colors',
                  current.size === size ? 'border-blood bg-blood text-white' : 'border-ink-500 text-bone-200 hover:border-bone',
                )}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {facets.colors.length > 0 && (
        <div>
          <h3 className="eyebrow mb-3">Colour</h3>
          <div className="flex flex-wrap gap-2">
            {facets.colors.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => apply({ color: current.color === color ? '' : color })}
                className={cn(
                  'border px-3 py-1.5 font-display text-sm font-bold uppercase tracking-wider transition-colors',
                  current.color === color ? 'border-blood bg-blood text-white' : 'border-ink-500 text-bone-200 hover:border-bone',
                )}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="eyebrow mb-3">Price</h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={min}
            onChange={(e) => setMin(e.target.value)}
            placeholder={String(facets.priceRange.min)}
            aria-label="Minimum price"
            className="input px-3 py-2"
          />
          <span className="text-bone-500">–</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={max}
            onChange={(e) => setMax(e.target.value)}
            placeholder={String(facets.priceRange.max)}
            aria-label="Maximum price"
            className="input px-3 py-2"
          />
        </div>
        <button type="button" onClick={() => apply({ min, max })} className="btn-outline btn-sm mt-3 w-full">
          Apply price
        </button>
      </div>

      <div className="space-y-3 border-t border-ink-600 pt-5">
        <label className="flex cursor-pointer items-center gap-3 text-sm text-bone-200">
          <input
            type="checkbox"
            checked={Boolean(current.sale)}
            onChange={(e) => apply({ sale: e.target.checked })}
            className="h-4 w-4 accent-blood"
          />
          On sale only
        </label>
        <label className="flex cursor-pointer items-center gap-3 text-sm text-bone-200">
          <input
            type="checkbox"
            checked={Boolean(current.stock)}
            onChange={(e) => apply({ stock: e.target.checked })}
            className="h-4 w-4 accent-blood"
          />
          In stock only
        </label>
      </div>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={() => {
            setMin('');
            setMax('');
            router.push('/shop');
          }}
          className="w-full border border-ink-500 py-2.5 font-display text-sm font-bold uppercase tracking-wider text-bone hover:border-blood hover:text-blood"
        >
          Clear all filters ({activeCount})
        </button>
      )}
    </div>
  );

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-outline btn-sm lg:hidden">
        <SlidersHorizontal className="h-4 w-4" />
        Filters {activeCount > 0 && `(${activeCount})`}
      </button>

      <aside className="hidden lg:col-span-3 lg:block" aria-label="Product filters">
        {panel}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 flex bg-ink/80 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)}>
          <div className="h-full w-full max-w-sm overflow-y-auto border-r border-ink-600 bg-ink p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl font-extrabold uppercase">Filters</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close filters" className="grid h-9 w-9 place-items-center text-bone">
                <X className="h-5 w-5" />
              </button>
            </div>
            {panel}
            <button type="button" onClick={() => setOpen(false)} className="btn-primary btn-md mt-8 w-full">
              Show results
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function SortSelect({ current }: { current: ShopFilterState }) {
  const router = useRouter();
  const options = [
    { value: 'featured', label: 'Featured' },
    { value: 'newest', label: 'Newest' },
    { value: 'price-asc', label: 'Price: low to high' },
    { value: 'price-desc', label: 'Price: high to low' },
    { value: 'name', label: 'Name: A–Z' },
  ];

  function onChange(sort: string) {
    const params = new URLSearchParams(window.location.search);
    if (sort === 'featured') params.delete('sort');
    else params.set('sort', sort);
    params.delete('page');
    router.push(`/shop?${params.toString()}`);
  }

  return (
    <label className="flex items-center gap-2 text-sm text-bone-400">
      <span className="hidden sm:inline">Sort by</span>
      <select
        value={current.sort || 'featured'}
        onChange={(e) => onChange(e.target.value)}
        className="border border-ink-500 bg-ink-800 px-3 py-2 font-display text-sm font-bold uppercase tracking-wider text-bone focus:border-blood focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
