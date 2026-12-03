import { getCustomer } from '@/lib/auth';
import { listCampaigns } from '@/lib/data/content';
import { listCategories } from '@/lib/data/products';
import { getSettings } from '@/lib/settings';
import { HeaderClient } from './HeaderClient';

export async function SiteHeader() {
  const settings = getSettings();
  const categories = listCategories().map((c) => ({ slug: c.slug, name: c.name }));
  const campaign = listCampaigns('announcement')[0];

  const announcement = campaign
    ? { text: campaign.subtitle || campaign.title, cta: campaign.cta_text || 'Shop now', link: campaign.cta_link || '/shop' }
    : settings.brand.announcement
      ? { text: settings.brand.announcement, cta: '', link: '/shop' }
      : null;

  const customer = await getCustomer();

  return (
    <HeaderClient
      brand={{ name: settings.brand.name, logo: settings.brand.logo, tagline: settings.brand.tagline }}
      categories={categories}
      announcement={announcement}
      currency={settings.brand.currency}
      isLoggedIn={Boolean(customer)}
    />
  );
}
