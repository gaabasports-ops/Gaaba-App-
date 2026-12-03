'use client';

import { Heart } from 'lucide-react';
import { cn } from '@/lib/format';
import { useToast } from '@/components/Providers';
import { useWishlist } from './WishlistContext';

export function WishlistButton({ productId, className, compact = false }: { productId: number; className?: string; compact?: boolean }) {
  const { has, toggle } = useWishlist();
  const { push } = useToast();
  const active = has(productId);

  return (
    <button
      type="button"
      aria-label={active ? 'Remove from wishlist' : 'Save to wishlist'}
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(productId);
        push(active ? 'Removed from your wishlist.' : 'Saved to your wishlist.');
      }}
      className={cn(
        'grid place-items-center border transition-colors',
        compact ? 'h-9 w-9' : 'h-10 w-10',
        active ? 'border-blood bg-blood text-white' : 'border-ink-500/40 bg-ink/80 text-bone hover:border-blood hover:text-blood',
        className,
      )}
    >
      <Heart className="h-4 w-4" fill={active ? 'currentColor' : 'none'} />
    </button>
  );
}
