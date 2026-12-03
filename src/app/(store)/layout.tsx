import { CartDrawer } from '@/components/cart/CartDrawer';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  const settings = getSettings();
  return (
    <div className="flex min-h-screen flex-col bg-ink">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <CartDrawer currency={settings.brand.currency} />
      <WhatsAppButton phone={settings.contact.whatsapp} message={settings.contact.whatsapp_message} />
    </div>
  );
}
