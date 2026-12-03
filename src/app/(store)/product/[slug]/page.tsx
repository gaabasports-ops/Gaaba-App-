import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, RotateCcw, ShieldCheck, Star, Truck } from 'lucide-react';
import { AddToCartPanel } from '@/components/product/AddToCartPanel';
import { Price, ProductGrid } from '@/components/product/ProductCard';
import { ProductGallery } from '@/components/product/ProductGallery';
import { ReviewForm } from '@/components/product/ReviewForm';
import { listReviews } from '@/lib/data/content';
import { getProductBySlug, getRelatedProducts } from '@/lib/data/products';
import { discountPercent, formatDate, formatMoney } from '@/lib/format';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: 'Product not found' };
  return {
    title: product.name,
    description: product.subtitle || product.description.slice(0, 150),
    openGraph: { title: product.name, description: product.subtitle, images: product.images[0] ? [`/api/media/${product.images[0]}`] : undefined },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const settings = getSettings();
  const currency = settings.brand.currency;
  const related = getRelatedProducts(product, 4);
  const reviews = listReviews({ productId: product.id });
  const percent = discountPercent(product.price, product.sale_price);
  const lowStock = product.stock > 0 && product.stock <= Number(settings.system.low_stock_threshold || 5);

  return (
    <div className="bg-ink">
      <section className="bg-bone text-ink">
        <div className="shell py-6 lg:py-10">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1 text-xs uppercase tracking-wider text-ink-300">
            <Link href="/" className="hover:text-blood">
              Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/shop" className="hover:text-blood">
              Shop
            </Link>
            {product.category_slug && (
              <>
                <ChevronRight className="h-3 w-3" />
                <Link href={`/shop?category=${product.category_slug}`} className="hover:text-blood">
                  {product.category_name}
                </Link>
              </>
            )}
            <ChevronRight className="h-3 w-3" />
            <span className="text-ink">{product.name}</span>
          </nav>

          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ProductGallery images={product.images} name={product.name} />
            </div>

            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2">
                {product.badge && (
                  <span className="bg-ink px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-bone">{product.badge}</span>
                )}
                {percent > 0 && (
                  <span className="bg-blood px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-white">Save {percent}%</span>
                )}
              </div>

              <h1 className="display-lg mt-3 text-ink">{product.name}</h1>
              {product.subtitle && <p className="mt-3 text-base text-ink-300">{product.subtitle}</p>}

              <div className="mt-4 flex items-center gap-3">
                <div className="flex gap-0.5 text-blood" aria-label={`Rated ${product.rating_avg || 0} out of 5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4" fill={i < Math.round(product.rating_avg) ? 'currentColor' : 'none'} />
                  ))}
                </div>
                <a href="#reviews" className="text-sm text-ink-300 underline-offset-4 hover:text-blood hover:underline">
                  {product.rating_count > 0 ? `${product.rating_avg.toFixed(1)} · ${product.rating_count} review${product.rating_count === 1 ? '' : 's'}` : 'No reviews yet'}
                </a>
              </div>

              <div className="mt-6 flex items-end gap-3">
                <Price price={product.price} salePrice={product.sale_price} currency={currency} size="lg" />
                {percent > 0 && (
                  <span className="pb-1 text-sm text-ink-300">
                    You save {formatMoney(product.price - (product.sale_price as number), currency)}
                  </span>
                )}
              </div>

              <p className="mt-3 font-display text-sm font-bold uppercase tracking-wider">
                {product.stock <= 0 ? (
                  <span className="text-blood">Out of stock</span>
                ) : lowStock ? (
                  <span className="text-blood">Low stock — only {product.stock} left</span>
                ) : (
                  <span className="text-ink">In stock · {product.stock} available</span>
                )}
              </p>

              <p className="mt-5 leading-relaxed text-ink-300">{product.description}</p>

              <div className="mt-8">
                <AddToCartPanel product={product} />
              </div>

              <ul className="mt-8 space-y-3 border-t border-bone-300 pt-6 text-sm text-ink-300">
                <li className="flex items-start gap-3">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-blood" />
                  <span>{product.delivery_note || `Standard delivery in ${settings.shipping.standard_eta}. Free shipping over ${formatMoney(settings.shipping.free_threshold, currency)}.`}</span>
                </li>
                <li className="flex items-start gap-3">
                  <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-blood" />
                  <span>30-day returns on unused items in original packaging.</span>
                </li>
                <li className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blood" />
                  <span>SKU {product.sku} · Genuine Gaaba Sport equipment.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Details */}
          <div className="mt-14 grid gap-10 border-t border-bone-300 pt-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="display-md text-ink">Specifications</h2>
              {product.specs.length > 0 ? (
                <dl className="mt-5 divide-y divide-bone-300 border-y border-bone-300">
                  {product.specs.map((spec, i) => (
                    <div key={i} className="flex justify-between gap-4 py-3 text-sm">
                      <dt className="font-display font-bold uppercase tracking-wider text-ink-300">{spec.label}</dt>
                      <dd className="text-right text-ink">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-4 text-sm text-ink-300">No specifications listed for this product yet.</p>
              )}
            </div>
            <div className="lg:col-span-7">
              <h2 className="display-md text-ink">Delivery &amp; Returns</h2>
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-ink-300">
                <p>
                  Orders placed before 2 PM ship the same working day. Standard delivery takes {settings.shipping.standard_eta}; express delivery takes{' '}
                  {settings.shipping.express_eta}.
                </p>
                <p>{settings.shipping.international_note}</p>
                <p>
                  Unused items in original packaging can be returned within 30 days. For hygiene reasons, mouth guards and opened hand wraps cannot be returned.
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <Link href="/policies/shipping-policy" className="font-display font-bold uppercase tracking-wider text-ink underline underline-offset-4 hover:text-blood">
                    Shipping policy
                  </Link>
                  <Link href="/policies/returns-policy" className="font-display font-bold uppercase tracking-wider text-ink underline underline-offset-4 hover:text-blood">
                    Returns policy
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="border-t border-ink-600 bg-ink-800 py-16">
        <div className="shell grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">Reviews</p>
            <h2 className="display-md mt-2 text-bone">
              {product.rating_count > 0 ? `${product.rating_avg.toFixed(1)} out of 5` : 'No reviews yet'}
            </h2>
            <p className="mt-1 text-sm text-bone-400">
              {product.rating_count > 0 ? `${product.rating_count} verified review${product.rating_count === 1 ? '' : 's'}` : 'Be the first to review this product.'}
            </p>

            <div className="mt-8 space-y-4">
              {reviews.map((review) => (
                <article key={review.id} className="border border-ink-500 bg-ink p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex gap-0.5 text-blood">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5" fill={i < review.rating ? 'currentColor' : 'none'} />
                      ))}
                    </div>
                    <span className="text-xs text-bone-500">{formatDate(review.created_at)}</span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold uppercase text-bone">{review.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-bone-300">{review.body}</p>
                  <p className="mt-3 font-display text-xs font-bold uppercase tracking-wider text-bone-400">{review.customer_name}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <ReviewForm productId={product.id} />
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-ink py-16">
          <div className="shell">
            <p className="eyebrow">Complete your kit</p>
            <h2 className="display-md mt-2 text-bone">You might also need</h2>
            <div className="mt-8">
              <ProductGrid products={related} currency={currency} />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
