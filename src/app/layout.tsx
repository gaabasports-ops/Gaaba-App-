import type { Metadata, Viewport } from 'next';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700.css';
import '@fontsource/barlow-condensed/800.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import './globals.css';
import { Providers } from '@/components/Providers';
import { getCustomer } from '@/lib/auth';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { seo, brand } = getSettings();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
    title: { default: seo.title || `${brand.name} — ${brand.tagline}`, template: `%s | ${brand.name}` },
    description: seo.description,
    openGraph: {
      title: seo.title,
      description: seo.description,
      siteName: brand.name,
      type: 'website',
    },
    icons: { icon: '/icon.svg' },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0A0A0B',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const customer = await getCustomer();
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink text-bone">
        <Providers isLoggedIn={Boolean(customer)}>{children}</Providers>
      </body>
    </html>
  );
}
