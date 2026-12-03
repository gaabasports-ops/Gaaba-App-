import type { Metadata } from 'next';
import Link from 'next/link';
import { Download } from 'lucide-react';
import { ProductGrid } from '@/components/product/ProductCard';
import { ShopFilters, SortSelect } from '@/components/shop/ShopFilters';
import { listCatalogs } from '@/lib/data/catalogs';
import { listCampaigns } from '@/lib/data/content';
import { getFacets, listCategories, listProducts } from '@/lib/data/products';
import { cn, formatBytes, mediaUrl } from '@/lib/format';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Shop Boxing Gloves, Bags, Protection & Apparel',
  description: 'Shop the full Gaaba Sport range: boxing gloves, hand wraps, punching bags, head guards, mouth guards, apparel, shoes, gym equipment and accessories.',
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const get = (key: string) => (typeof sp[key] === 'string' ? (sp[key] as string) : undefined);

  const category = get('category');
  const q = get('q');
  const settings = getSettings();
  const currency = settings.brand.currency;

  const result = listProducts({
    category,
    q,
    size: get('size'),
    color: get('color'),
    min: get('min') ? Number(get('min')) : undefined,
    max: get('max') ? Number(get('max')) : undefined,
    sale: get('sale') === '1',
    inStock: get('stock') === '1',
    sort: get('sort') || 'featured',
    page: Number(get('page') || 1),
    pageSize: 12,
  });

  const categories = listCategories();
  const facets = getFacets();
  const currentCategory = categories.find((c) => c.slug === category);
  const catalogs = listCatalogs();
  const featuredCatalog = catalogs.find((c) => c.is_featured === 1) || catalogs[0];
  const shopCampaign = listCampaigns('shop')[0];

  const current = {
    category,
    q,
    size: get('size'),
    color: get('color'),
    min: get('min'),
    max: get('max'),
    sale: get('sale') === '1',
    stock: get('stock') === '1',
    sort: get('sort'),
  };

  const title = currentCategory ? currentCategory.name : q ? `Search: “${q}”` : get('sale') === '1' ? 'Sale' : 'All Products';

  const pageHref = (page: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(sp)) if (typeof value === 'string' && key !== 'page') params.set(key, value);
    params.set('page', String(page));
    return `/shop?${params.toString()}`;
  };

  return (
    <div className="bg-ink">
      <header className="border-b border-ink-600 bg-ink-800 py-10 lg:py-14">
        <div className="shell flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="eyebrow">Shop</p>
            <h1 className="display-lg mt-2 text-bone">{title}</h1>
            <p className="mt-3 max-w-2xl text-bone-400">
              {currentCategory?.description || 'Fight-grade equipment for every round. Filter by category, size, colour and price.'}
            </p>
          </div>
          {featuredCatalog && (
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/catalogs" className="btn-outline btn-sm">
                Preview catalog
              </Link>
              <a href={`/api/catalogs/${featuredCatalog.id}/download?download=1`} className="btn-bone btn-sm">
                <Download className="h-4 w-4" />
                Download Catalog (PDF)
              </a>
              <span className="w-full text-xs text-bone-500 lg:w-auto">
                {featuredCatalog.title} · {featuredCatalog.page_count || '—'} pages · {formatBytes(featuredCatalog.file_size)}
              </span>
            </div>
          )}
        </div>
      </header>

      {/* Category navigation */}
      <nav aria-label="Categories" className="border-b border-ink-600 bg-ink">
        <div className="shell no-scrollbar flex gap-2 overflow-x-auto py-4">
          <Link
            href="/shop"
            className={cn(
              'shrink-0 border px-4 py-2 font-display text-sm font-bold uppercase tracking-wider transition-colors',
              !category ? 'border-blood bg-blood text-white' : 'border-ink-500 text-bone-200 hover:border-bone',
            )}
          >
            All
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className={cn(
                'shrink-0 border px-4 py-2 font-display text-sm font-bold uppercase tracking-wider transition-colors',
                category === cat.slug ? 'border-blood bg-blood text-white' : 'border-ink-500 text-bone-200 hover:border-bone',
              )}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </nav>

      {shopCampaign && (
        <div className="border-b border-ink-600 bg-ink-800">
          <div className="shell flex flex-col items-start gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              {shopCampaign.image && <img src={mediaUrl(shopCampaign.image)} alt="" className="hidden h-14 w-20 object-cover sm:block" />}
              <div>
                <p className="font-display text-lg font-bold uppercase text-bone">{shopCampaign.title}</p>
                <p className="text-sm text-bone-400">{shopCampaign.subtitle}</p>
              </div>
            </div>
            {shopCampaign.cta_text && (
              <Link href={shopCampaign.cta_link || '/shop?sale=1'} className="btn-primary btn-sm">
                {shopCampaign.cta_text}
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="shell grid gap-8 py-10 lg:grid-cols-12 lg:py-14">
        <ShopFilters facets={facets} categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} current={current} />

        <div className="lg:col-span-9">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-bone-400">
              {result.total} {result.total === 1 ? 'product' : 'products'}
              {q && (
                <>
                  {' '}
                  for <span className="text-bone">“{q}”</span>
                </>
              )}
            </p>
            <SortSelect current={current} />
          </div>

          {result.items.length === 0 ? (
            <div className="border border-ink-600 bg-ink-800 p-12 text-center">
              <p className="font-display text-2xl font-bold uppercase text-bone">No products match these filters</p>
              <p className="mt-2 text-sm text-bone-400">Try removing a filter or searching for something else.</p>
              <Link href="/shop" className="btn-primary btn-md mt-6">
                Reset filters
              </Link>
            </div>
          ) : (
            <ProductGrid products={result.items} currency={currency} columns={3} />
          )}

          {result.pages > 1 && (
            <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
              {Array.from({ length: result.pages }).map((_, i) => {
                const page = i + 1;
                return (
                  <Link
                    key={page}
                    href={pageHref(page)}
                    className={cn(
                      'grid h-10 w-10 place-items-center border font-display text-sm font-bold',
                      page === result.page ? 'border-blood bg-blood text-white' : 'border-ink-500 text-bone hover:border-bone',
                    )}
                  >
                    {page}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
