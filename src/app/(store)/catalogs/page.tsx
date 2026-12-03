import type { Metadata } from 'next';
import { CatalogsClient } from '@/components/catalog/CatalogsClient';
import { listCatalogs } from '@/lib/data/catalogs';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'PDF Catalogs',
  description: 'Preview and download Gaaba Sport PDF catalogs: main product catalog, boxing gloves, gym equipment, wholesale and seasonal offers.',
};

export default async function CatalogsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const preview = typeof sp.preview === 'string' ? Number(sp.preview) : undefined;
  const settings = getSettings();
  const catalogs = listCatalogs();

  return (
    <div className="bg-ink">
      <header className="border-b border-ink-600 bg-ink py-12 lg:py-20">
        <div className="shell">
          <p className="eyebrow">Catalogs</p>
          <h1 className="display-lg mt-2 text-bone">{settings.home.catalog_title}</h1>
          <p className="mt-3 max-w-2xl text-bone-400">{settings.home.catalog_subtitle}</p>
        </div>
      </header>
      {catalogs.length === 0 ? (
        <div className="shell py-20 text-center text-bone-400">No catalogs have been published yet.</div>
      ) : (
        <CatalogsClient catalogs={catalogs} initialPreviewId={preview} />
      )}
    </div>
  );
}
