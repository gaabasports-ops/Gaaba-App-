import type { Metadata } from 'next';
import { KitBuilder } from '@/components/kit/KitBuilder';
import { listBundles, listKitLevels } from '@/lib/data/content';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Build Your Kit',
  description: 'Select your training level and get a recommended Gaaba Sport boxing bundle with built-in savings.',
};

export default async function BuildYourKitPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const level = typeof sp.level === 'string' ? sp.level : undefined;
  const settings = getSettings();
  const levels = listKitLevels();
  const bundles = listBundles();

  return (
    <div className="bg-ink">
      <header className="border-b border-ink-600 bg-ink-800 py-12 lg:py-20">
        <div className="shell">
          <p className="eyebrow">Bundles</p>
          <h1 className="display-lg mt-2 text-bone">{settings.home.kit_title}</h1>
          <p className="mt-3 max-w-2xl text-bone-400">{settings.home.kit_subtitle}</p>
        </div>
      </header>
      <section className="shell py-12 lg:py-16">
        <KitBuilder levels={levels} bundles={bundles} currency={settings.brand.currency} initialLevel={level} />
      </section>
    </div>
  );
}
