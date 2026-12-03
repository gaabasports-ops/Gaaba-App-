import type { Metadata } from 'next';
import { WishlistClient } from '@/components/wishlist/WishlistClient';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Wishlist' };

export default function WishlistPage() {
  const settings = getSettings();
  return (
    <div className="bg-ink">
      <WishlistClient currency={settings.brand.currency} />
    </div>
  );
}
