import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { WishlistButton } from '@/components/wishlist/WishlistButton';
import { discountPercent, formatMoney, mediaUrl } from '@/lib/format';
import type { Product } from '@/lib/types';

export function Price({
  price,
  salePrice,
  currency,
  size = 'md',
  dark = false,
}: {
  price: number;
  salePrice?: number | null;
  currency: string;
  size?: 'sm' | 'md' | 'lg';
  dark?: boolean;
}) {
  const onSale = Boolean(salePrice && salePrice < price);
  const sizes = {
    sm: 'text-lg',
    md: 'text-xl sm:text-2xl',
    lg: 'text-3xl sm:text-4xl',
  }[size];
  return (
    <span className="inline-flex items-baseline gap-2">
      <span className={`font-display font-extrabold ${sizes} ${onSale ? 'text-blood' : dark ? 'text-bone' : 'text-ink'}`}>
        {formatMoney(onSale ? (salePrice as number) : price, currency)}
      </span>
      {onSale && (
        <span className={`font-display text-sm font-semibold line-through ${dark ? 'text-bone-500' : 'text-bone-500'}`}>
          {formatMoney(price, currency)}
        </span>
      )}
    </span>
  );
}

export function ProductCard({ product, currency }: { product: Product; currency: string }) {
  const percent = discountPercent(product.price, product.sale_price);
  const soldOut = product.stock <= 0;

  return (
    <article className="group relative flex flex-col bg-bone text-ink">
      <Link href={`/product/${product.slug}`} className="relative block aspect-square overflow-hidden bg-bone-200">
        <img
          src={mediaUrl(product.images[0])}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {percent > 0 && (
            <span className="bg-blood px-2 py-0.5 font-display text-xs font-bold uppercase tracking-wider text-white">Save {percent}%</span>
          )}
          {product.badge && !percent && (
            <span className="bg-ink px-2 py-0.5 font-display text-xs font-bold uppercase tracking-wider text-bone">{product.badge}</span>
          )}
          {product.is_new === 1 && !product.badge && !percent && (
            <span className="bg-ink px-2 py-0.5 font-display text-xs font-bold uppercase tracking-wider text-bone">New</span>
          )}
        </div>
        {soldOut && (
          <div className="absolute inset-0 grid place-items-center bg-ink/60">
            <span className="border border-bone px-3 py-1 font-display text-sm font-bold uppercase tracking-widest text-bone">Sold out</span>
          </div>
        )}
      </Link>
      <WishlistButton productId={product.id} className="absolute right-3 top-3" />

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <p className="font-display text-[11px] font-bold uppercase tracking-eyebrow text-bone-500">
            {product.category_name || 'Gaaba Sport'}
          </p>
          <h3 className="mt-1 font-display text-xl font-bold uppercase leading-tight tracking-tight">
            <Link href={`/product/${product.slug}`} className="hover:text-blood">
              {product.name}
            </Link>
          </h3>
          {product.subtitle && <p className="mt-1 line-clamp-1 text-xs text-ink-300">{product.subtitle}</p>}
        </div>
        <div className="flex items-center justify-between">
          <Price price={product.price} salePrice={product.sale_price} currency={currency} size="sm" />
          <span className="inline-flex items-center gap-1 font-display text-xs font-bold uppercase tracking-wider text-ink-300 transition-colors group-hover:text-blood">
            View
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, currency, columns = 4 }: { products: Product[]; currency: string; columns?: 3 | 4 }) {
  if (!products.length) {
    return <p className="py-12 text-center text-bone-400">No products here yet.</p>;
  }
  return (
    <div
      className={`grid grid-cols-2 gap-3 sm:gap-5 ${
        columns === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
      }`}
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} currency={currency} />
      ))}
    </div>
  );
}
