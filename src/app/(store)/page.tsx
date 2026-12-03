import Link from 'next/link';
import { ArrowRight, Download, Eye, Star } from 'lucide-react';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { NewsletterForm } from '@/components/forms/NewsletterForm';
import { ProductGrid } from '@/components/product/ProductCard';
import { Reveal } from '@/components/ui/Reveal';
import { listBanners, listBlogPosts, listCampaigns, listKitLevels, listReviews, listShowcase } from '@/lib/data/content';
import { listCatalogs } from '@/lib/data/catalogs';
import { listCategories, listProducts } from '@/lib/data/products';
import { formatBytes, formatDate, mediaUrl } from '@/lib/format';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const settings = getSettings();
  const home = settings.home;
  const currency = settings.brand.currency;

  const heroes = listBanners('hero');
  const promos = listBanners('promo');
  const categories = listCategories({ featuredOnly: true }).slice(0, 6);
  const arrivals = listProducts({ isNew: true, pageSize: 8, sort: 'newest' }).items;
  const fallbackProducts = listProducts({ featured: true, pageSize: 8 }).items;
  const products = arrivals.length >= 4 ? arrivals : fallbackProducts;
  const campaigns = listCampaigns('home');
  const reviews = listReviews({ featuredOnly: true, limit: 3 });
  const catalogs = listCatalogs();
  const featuredCatalog = catalogs.find((c) => c.is_featured === 1) || catalogs[0];
  const otherCatalogs = catalogs.filter((c) => c.id !== featuredCatalog?.id).slice(0, 4);
  const showcase = listShowcase().filter((s) => s.is_featured === 1).slice(0, 4);
  const posts = listBlogPosts({ limit: 3 });
  const levels = listKitLevels();
  const totalProducts = listProducts({ pageSize: 1 }).total;

  const marquee = ['Train Hard. Fight Strong.', 'Fight-grade materials', 'Tested in real camps', 'Worldwide delivery', 'Built for fighters'];

  return (
    <>
      {heroes.length > 0 ? (
        <HeroCarousel banners={heroes} />
      ) : (
        <section className="shell py-24">
          <p className="eyebrow">{home.hero_eyebrow}</p>
          <h1 className="display-xl mt-4">{home.hero_title}</h1>
          <p className="mt-6 max-w-xl text-bone-300">{home.hero_subtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={home.hero_cta_link || '/shop'} className="btn-primary btn-lg">
              {home.hero_cta_text}
            </Link>
            <Link href={home.hero_secondary_link || '/build-your-kit'} className="btn-outline btn-lg">
              {home.hero_secondary_text}
            </Link>
          </div>
        </section>
      )}

      {/* Ticker */}
      <div className="overflow-hidden border-y border-ink-600 bg-ink-800 py-3">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-sm font-bold uppercase tracking-eyebrow text-bone-300">
          {[0, 1].map((half) => (
            <div key={half} className="flex gap-10">
              {marquee.map((item, i) => (
                <span key={`${half}-${i}`} className="flex items-center gap-10">
                  {item}
                  <span className="h-1.5 w-1.5 bg-blood" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Featured collections */}
      <section className="bg-ink py-16 lg:py-24">
        <div className="shell">
          <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Shop by category</p>
              <h2 className="display-lg mt-3 text-bone">{home.collections_title}</h2>
              <p className="mt-3 max-w-xl text-bone-400">{home.collections_subtitle}</p>
            </div>
            <Link href="/shop" className="btn-outline btn-sm self-start sm:self-auto">
              All categories
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {categories.map((cat, i) => (
              <Reveal key={cat.slug} delay={i * 60}>
                <Link href={`/shop?category=${cat.slug}`} className="group relative block aspect-[4/5] overflow-hidden bg-ink-700">
                  <img
                    src={mediaUrl(cat.image)}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="font-display text-xs font-bold uppercase tracking-eyebrow text-bone-400">
                      {String(i + 1).padStart(2, '0')} — {cat.product_count ?? 0} products
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-extrabold uppercase leading-none text-bone sm:text-3xl">{cat.name}</h3>
                    <span className="mt-3 inline-flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-bone transition-colors group-hover:text-blood">
                      Shop
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section className="bg-bone py-16 text-ink lg:py-24">
        <div className="shell">
          <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Just landed</p>
              <h2 className="display-lg mt-3 text-ink">{home.arrivals_title}</h2>
              <p className="mt-3 max-w-xl text-ink-300">{home.arrivals_subtitle}</p>
            </div>
            <Link href="/shop?sort=newest" className="btn-outline-ink btn-sm self-start sm:self-auto">
              View all {totalProducts} products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
          <div className="mt-10">
            <ProductGrid products={products} currency={currency} />
          </div>
        </div>
      </section>

      {/* Promotional banners */}
      {promos.length > 0 && (
        <section className="bg-ink py-16 lg:py-20">
          <div className="shell grid gap-4 lg:grid-cols-2">
            {promos.slice(0, 2).map((banner) => (
              <Reveal key={banner.id}>
                <div className="group relative flex min-h-[340px] flex-col justify-end overflow-hidden border border-ink-600 p-7 sm:p-10">
                  <img
                    src={mediaUrl(banner.image)}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/20" />
                  <div className="relative">
                    {banner.badge && (
                      <span className="mb-4 inline-block bg-blood px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-white">
                        {banner.badge}
                      </span>
                    )}
                    <p className="eyebrow">{banner.eyebrow}</p>
                    <h3 className="display-md mt-2 text-bone sm:text-4xl">{banner.title}</h3>
                    <p className="mt-3 max-w-md text-sm text-bone-300">{banner.subtitle}</p>
                    {banner.cta_text && (
                      <Link href={banner.cta_link || '/shop'} className="btn-bone btn-sm mt-6">
                        {banner.cta_text}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Seasonal campaign */}
      {campaigns.slice(0, 1).map((campaign) => (
        <section key={campaign.id} className="border-y border-ink-600 bg-ink-800">
          <div className="shell grid items-center gap-8 py-14 lg:grid-cols-12 lg:py-20">
            <div className="lg:col-span-7">
              {campaign.badge && (
                <span className="inline-block bg-blood px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-white">
                  {campaign.badge}
                </span>
              )}
              <h2 className="display-lg mt-4 text-bone">{campaign.title}</h2>
              <p className="mt-4 max-w-xl text-bone-300">{campaign.description || campaign.subtitle}</p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                {campaign.discount_code && (
                  <div className="border border-dashed border-bone-400 px-4 py-2">
                    <span className="mr-2 text-xs uppercase tracking-wider text-bone-400">Code</span>
                    <span className="font-display text-xl font-extrabold tracking-wider text-bone">{campaign.discount_code}</span>
                  </div>
                )}
                {campaign.cta_text && (
                  <Link href={campaign.cta_link || '/shop?sale=1'} className="btn-primary btn-md">
                    {campaign.cta_text}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>
            <div className="lg:col-span-5">
              {campaign.image && (
                <img src={mediaUrl(campaign.image)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
              )}
            </div>
          </div>
        </section>
      ))}

      {/* Build your kit */}
      <section className="bg-bone py-16 text-ink lg:py-24">
        <div className="shell grid items-center gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <p className="eyebrow">Bundles</p>
            <h2 className="display-lg mt-3 text-ink">{home.kit_title}</h2>
            <p className="mt-4 max-w-lg text-ink-300">{home.kit_subtitle}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {levels.map((level) => (
                <Link
                  key={level.slug}
                  href={`/build-your-kit?level=${level.slug}`}
                  className="border border-ink px-4 py-2 font-display text-sm font-bold uppercase tracking-wider transition-colors hover:bg-ink hover:text-bone"
                >
                  {level.name}
                </Link>
              ))}
            </div>
            <Link href="/build-your-kit" className="btn-primary btn-lg mt-8">
              Build Your Kit
              <ArrowRight className="h-5 w-5" />
            </Link>
          </Reveal>
          <div className="grid grid-cols-2 gap-3 lg:col-span-6">
            {fallbackProducts.slice(0, 4).map((product) => (
              <Link key={product.id} href={`/product/${product.slug}`} className="group block overflow-hidden bg-bone-200">
                <img
                  src={mediaUrl(product.images[0])}
                  alt={product.name}
                  loading="lazy"
                  className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* PDF catalogs */}
      {featuredCatalog && (
        <section className="bg-ink py-16 lg:py-24">
          <div className="shell grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow">PDF catalog</p>
              <h2 className="display-lg mt-3 text-bone">{home.catalog_title}</h2>
              <p className="mt-4 text-bone-400">{home.catalog_subtitle}</p>
              <div className="mt-8 border border-ink-500 bg-ink-800 p-5">
                <div className="flex items-start gap-4">
                  {featuredCatalog.cover_image && (
                    <img src={mediaUrl(featuredCatalog.cover_image)} alt="" className="h-24 w-20 shrink-0 object-cover" />
                  )}
                  <div className="min-w-0">
                    <p className="font-display text-xs font-bold uppercase tracking-eyebrow text-blood">Featured · Newest</p>
                    <h3 className="mt-1 font-display text-2xl font-extrabold uppercase text-bone">{featuredCatalog.title}</h3>
                    <p className="mt-1 text-xs text-bone-400">
                      Version {featuredCatalog.version || '1.0'} · {featuredCatalog.page_count || '—'} pages · {formatBytes(featuredCatalog.file_size)}
                    </p>
                  </div>
                </div>
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  <Link href={`/catalogs?preview=${featuredCatalog.id}`} className="btn-outline btn-sm">
                    <Eye className="h-4 w-4" />
                    Preview
                  </Link>
                  <a href={`/api/catalogs/${featuredCatalog.id}/download?download=1`} className="btn-primary btn-sm">
                    <Download className="h-4 w-4" />
                    Download PDF
                  </a>
                </div>
              </div>
            </Reveal>

            <div className="lg:col-span-7">
              <p className="eyebrow mb-4">All catalogs</p>
              <ul className="divide-y divide-ink-600 border-y border-ink-600">
                {otherCatalogs.map((catalog) => (
                  <li key={catalog.id} className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="font-display text-xl font-bold uppercase text-bone">{catalog.title}</h3>
                      <p className="mt-1 max-w-md text-sm text-bone-400">{catalog.description}</p>
                      <p className="mt-1 text-xs text-bone-500">
                        {catalog.version || '1.0'} · {formatBytes(catalog.file_size)} · Updated {formatDate(catalog.published_at)}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Link href={`/catalogs?preview=${catalog.id}`} className="btn-outline btn-sm">
                        Preview
                      </Link>
                      <a href={`/api/catalogs/${catalog.id}/download?download=1`} className="btn-bone btn-sm" aria-label={`Download ${catalog.title}`}>
                        <Download className="h-4 w-4" />
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
              <Link href="/catalogs" className="btn-outline btn-sm mt-6">
                Open catalog library
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Reviews */}
      {reviews.length > 0 && (
        <section className="border-y border-ink-600 bg-ink-800 py-16 lg:py-24">
          <div className="shell">
            <Reveal>
              <p className="eyebrow">Reviews</p>
              <h2 className="display-lg mt-3 text-bone">{home.reviews_title}</h2>
              <p className="mt-3 text-bone-400">{home.reviews_subtitle}</p>
            </Reveal>
            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              {reviews.map((review) => (
                <article key={review.id} className="flex flex-col justify-between border border-ink-500 bg-ink p-6">
                  <div>
                    <div className="flex gap-1 text-blood" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4" fill={i < review.rating ? 'currentColor' : 'none'} />
                      ))}
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold uppercase leading-tight text-bone">{review.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-bone-300">“{review.body}”</p>
                  </div>
                  <div className="mt-6 border-t border-ink-600 pt-4">
                    <p className="font-display text-sm font-bold uppercase tracking-wider text-bone">{review.customer_name}</p>
                    {review.product_slug && (
                      <Link href={`/product/${review.product_slug}`} className="text-xs text-bone-400 hover:text-blood">
                        {review.product_name}
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Showcase */}
      {showcase.length > 0 && (
        <section className="bg-ink py-16 lg:py-24">
          <div className="shell">
            <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">Fighters · Coaches · Gyms · Events</p>
                <h2 className="display-lg mt-3 text-bone">{home.showcase_title}</h2>
                <p className="mt-3 max-w-xl text-bone-400">{home.showcase_subtitle}</p>
              </div>
              <Link href="/showcase" className="btn-outline btn-sm self-start sm:self-auto">
                See the full roster
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {showcase.map((item) => (
                <Link key={item.id} href={item.link || '/showcase'} className="group block border border-ink-600 bg-ink-800">
                  <div className="relative aspect-[4/5] overflow-hidden bg-ink-700">
                    {item.image ? (
                      <img
                        src={mediaUrl(item.image)}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="grid h-full place-items-center">
                        <span className="font-display text-6xl font-extrabold text-ink-500">{item.name.slice(0, 2).toUpperCase()}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
                    <span className="absolute left-3 top-3 bg-ink px-2 py-0.5 font-display text-[11px] font-bold uppercase tracking-eyebrow text-bone">
                      {item.type}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <h3 className="font-display text-xl font-extrabold uppercase leading-tight text-bone">{item.name}</h3>
                      <p className="mt-1 text-xs text-bone-300">{item.role_title}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Blog */}
      {posts.length > 0 && (
        <section className="bg-bone py-16 text-ink lg:py-24">
          <div className="shell">
            <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">Training</p>
                <h2 className="display-lg mt-3 text-ink">{home.blog_title}</h2>
                <p className="mt-3 max-w-xl text-ink-300">{home.blog_subtitle}</p>
              </div>
              <Link href="/blog" className="btn-outline-ink btn-sm self-start sm:self-auto">
                All articles
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {posts.map((post) => (
                <article key={post.id} className="group flex flex-col">
                  <Link href={`/blog/${post.slug}`} className="block overflow-hidden bg-bone-200">
                    <img
                      src={mediaUrl(post.cover_image)}
                      alt={post.title}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </Link>
                  <p className="mt-4 font-display text-xs font-bold uppercase tracking-eyebrow text-blood">
                    {post.category} · {post.read_time}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-extrabold uppercase leading-tight">
                    <Link href={`/blog/${post.slug}`} className="hover:text-blood">
                      {post.title}
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-ink-300">{post.excerpt}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter */}
      <section className="bg-ink py-16 lg:py-24">
        <div className="shell">
          <div className="border border-ink-600 bg-ink-800 p-8 sm:p-12 lg:p-16">
            <div className="stripe" />
            <h2 className="display-lg mt-6 max-w-2xl text-bone">{home.newsletter_title}</h2>
            <p className="mt-4 max-w-xl text-bone-400">{home.newsletter_subtitle}</p>
            <div className="mt-8">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
