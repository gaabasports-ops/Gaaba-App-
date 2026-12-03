'use client';

import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '@/components/cart/CartContext';
import { useToast } from '@/components/Providers';
import { WishlistButton } from '@/components/wishlist/WishlistButton';
import { cn } from '@/lib/format';
import type { Product } from '@/lib/types';

export function AddToCartPanel({ product }: { product: Product }) {
  const { addProduct, setDrawerOpen } = useCart();
  const { push } = useToast();
  const [size, setSize] = useState(product.sizes[0] || '');
  const [color, setColor] = useState(product.colors[0]?.name || '');
  const [qty, setQty] = useState(1);

  const outOfStock = product.stock <= 0;
  const maxQty = Math.max(1, Math.min(product.stock || 1, 20));

  function add() {
    addProduct(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0] || '',
        price: product.price,
        salePrice: product.sale_price,
        variant: [size, color].filter(Boolean).join(' / '),
        maxStock: product.stock,
      },
      qty,
    );
    push(`${product.name} added to your bag.`);
    setDrawerOpen(true);
  }

  return (
    <div className="space-y-6">
      {product.sizes.length > 0 && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="label-ink mb-0">Size</span>
            <span className="text-xs text-ink-300">{size}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                aria-pressed={size === s}
                className={cn(
                  'min-w-14 border px-3 py-2.5 font-display text-sm font-bold uppercase tracking-wider transition-colors',
                  size === s ? 'border-ink bg-ink text-bone' : 'border-bone-300 bg-white text-ink hover:border-ink',
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {product.colors.length > 0 && (
        <div>
          <span className="label-ink">Colour — {color}</span>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setColor(c.name)}
                aria-pressed={color === c.name}
                className={cn(
                  'flex items-center gap-2 border px-3 py-2 text-sm transition-colors',
                  color === c.name ? 'border-ink bg-white font-semibold' : 'border-bone-300 hover:border-ink',
                )}
              >
                <span className="h-4 w-4 border border-ink-500/40" style={{ backgroundColor: c.hex }} />
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-stretch gap-3">
        <div className="flex items-center border border-ink">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="h-12 w-11 text-lg text-ink hover:bg-bone-200">
            −
          </button>
          <span className="w-10 text-center font-display text-lg font-bold">{qty}</span>
          <button type="button" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} aria-label="Increase quantity" className="h-12 w-11 text-lg text-ink hover:bg-bone-200">
            +
          </button>
        </div>
        <button type="button" onClick={add} disabled={outOfStock} className="btn-primary btn-md flex-1">
          <ShoppingBag className="h-5 w-5" />
          {outOfStock ? 'Sold Out' : 'Add To Bag'}
        </button>
        <WishlistButton productId={product.id} className="h-12 w-12 border-bone-300 bg-white text-ink hover:border-blood hover:text-blood" />
      </div>
    </div>
  );
}
