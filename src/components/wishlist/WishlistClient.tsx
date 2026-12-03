'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { ProductGrid } from '@/components/product/ProductCard';
import { useWishlist } from './WishlistContext';
import type { Product } from '@/lib/types';

export function WishlistClient({ currency }: { currency: string }) {
  const { ids } = useWishlist();
  const [products, setProducts] = useState<Product[]>([]);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    if (ids.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetch(`/api/products?ids=${ids.join(',')}`)
      .then((r) => r.json())
      .then((data) => {
        const list = (data.products || []) as Array<Record<string, unknown>>;
        setProducts(
          list.map((p) => ({
            ...p,
            images: p.image ? [p.image] : [],
            category_name: p.category,
            badge: '',
            is_new: 0,
          })) as unknown as Product[],
        );
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [ids, mounted]);

  if (!mounted || loading) {
    return <div className="shell py-20 text-center text-bone-400">Loading your wishlist…</div>;
  }

  if (products.length === 0) {
    return (
      <div className="shell py-20 text-center">
        <Heart className="mx-auto h-12 w-12 text-ink-500" />
        <h1 className="display-lg mt-6 text-bone">Your wishlist is empty</h1>
        <p className="mt-3 text-bone-400">Tap the heart on any product to save it for later.</p>
        <Link href="/shop" className="btn-primary btn-lg mt-8">
          Shop The Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="shell py-10 lg:py-16">
      <p className="eyebrow">Saved</p>
      <h1 className="display-lg mt-2 text-bone">Your Wishlist ({products.length})</h1>
      <div className="mt-8">
        <ProductGrid products={products} currency={currency} />
      </div>
    </div>
  );
}
