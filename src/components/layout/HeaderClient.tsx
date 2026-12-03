'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Download, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { useCart } from '@/components/cart/CartContext';
import { useWishlist } from '@/components/wishlist/WishlistContext';
import { cn, formatMoney, mediaUrl } from '@/lib/format';

const NAV = [
  { href: '/shop', label: 'Shop' },
  { href: '/build-your-kit', label: 'Build Your Kit' },
  { href: '/showcase', label: 'Showcase' },
  { href: '/blog', label: 'Training' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

interface SearchResult {
  products: { id: number; slug: string; name: string; subtitle: string; price: number; image: string; category: string }[];
  categories: { slug: string; name: string }[];
}

export function HeaderClient({
  brand,
  categories,
  announcement,
  currency,
  isLoggedIn,
}: {
  brand: { name: string; logo: string; tagline: string };
  categories: { slug: string; name: string }[];
  announcement: { text: string; cta: string; link: string } | null;
  currency: string;
  isLoggedIn: boolean;
}) {
  const pathname = usePathname();
  const { count, setDrawerOpen } = useCart();
  const { count: wishCount } = useWishlist();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult>({ products: [], categories: [] });
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen || searchOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 50);
  }, [searchOpen]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults({ products: [], categories: [] });
      return;
    }
    setSearching(true);
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`)
        .then((r) => r.json())
        .then((data) => setResults({ products: data.products || [], categories: data.categories || [] }))
        .catch(() => setResults({ products: [], categories: [] }))
        .finally(() => setSearching(false));
    }, 240);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <>
      {announcement && (
        <div className="border-b border-ink-600 bg-ink-800 text-xs">
          <div className="shell flex items-center justify-center gap-3 py-2 text-center">
            <span className="h-1.5 w-1.5 shrink-0 animate-pulse-dot bg-blood" />
            <p className="font-display font-semibold uppercase tracking-[0.14em] text-bone-200">
              {announcement.text}
              {announcement.cta && (
                <Link href={announcement.link || '/shop'} className="ml-2 text-blood underline-offset-4 hover:underline">
                  {announcement.cta}
                </Link>
              )}
            </p>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-ink-600 bg-ink/95 backdrop-blur">
        <div className="shell flex h-16 items-center justify-between gap-4 lg:h-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="grid h-10 w-10 place-items-center text-bone hover:text-blood lg:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
            <Link href="/" aria-label={brand.name} className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-blood">
              <Logo logo={brand.logo} name={brand.name} />
            </Link>
          </div>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
            {NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'relative py-2 font-display text-base font-bold uppercase tracking-[0.1em] transition-colors',
                    active ? 'text-blood' : 'text-bone hover:text-blood',
                  )}
                >
                  {item.label}
                  {active && <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-blood" />}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/catalogs"
              className="btn btn-sm hidden border border-ink-500 text-bone hover:border-bone xl:inline-flex"
              title="Preview and download the PDF catalog"
            >
              <Download className="h-4 w-4 text-blood" />
              Download Catalog
            </Link>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="grid h-10 w-10 place-items-center text-bone hover:text-blood"
            >
              <Search className="h-5 w-5" />
            </button>
            <Link href="/wishlist" aria-label="Wishlist" className="relative grid h-10 w-10 place-items-center text-bone hover:text-blood">
              <Heart className="h-5 w-5" />
              {wishCount > 0 && (
                <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center bg-ink-500 px-1 text-[10px] font-bold text-bone">
                  {wishCount}
                </span>
              )}
            </Link>
            <Link
              href="/account"
              aria-label={isLoggedIn ? 'Your account' : 'Sign in'}
              className="hidden h-10 w-10 place-items-center text-bone hover:text-blood sm:grid"
            >
              <User className="h-5 w-5" />
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={`Cart with ${count} items`}
              className="relative grid h-10 w-10 place-items-center text-bone hover:text-blood"
            >
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute right-0.5 top-1 grid h-4 min-w-4 place-items-center bg-blood px-1 text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-ink lg:hidden">
          <div className="flex h-16 items-center justify-between border-b border-ink-600 px-4">
            <Logo logo={brand.logo} name={brand.name} />
            <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="grid h-10 w-10 place-items-center text-bone">
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex flex-col px-4 py-6" aria-label="Mobile">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between border-b border-ink-600 py-4 font-display text-3xl font-extrabold uppercase tracking-tight text-bone hover:text-blood"
              >
                {item.label}
                <ArrowRight className="h-5 w-5 text-blood" />
              </Link>
            ))}
            <Link
              href="/catalogs"
              className="mt-6 inline-flex items-center justify-center gap-2 border border-ink-500 py-3.5 font-display text-lg font-bold uppercase tracking-wider text-bone"
            >
              <Download className="h-5 w-5 text-blood" />
              Download Catalog
            </Link>
          </nav>
          <div className="px-4 pb-8">
            <p className="eyebrow mb-3">Categories</p>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <Link key={cat.slug} href={`/shop?category=${cat.slug}`} className="border border-ink-500 px-3 py-1.5 font-display text-sm font-bold uppercase tracking-wider text-bone-200">
                  {cat.name}
                </Link>
              ))}
            </div>
            <div className="mt-8 flex gap-4 text-sm text-bone-400">
              <Link href="/account" className="hover:text-blood">
                {isLoggedIn ? 'My account' : 'Sign in'}
              </Link>
              <Link href="/wishlist" className="hover:text-blood">
                Wishlist ({wishCount})
              </Link>
              <Link href="/track-order" className="hover:text-blood">
                Track order
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-ink/90 backdrop-blur-sm" onClick={() => setSearchOpen(false)}>
          <div className="shell pt-6 sm:pt-12" onClick={(e) => e.stopPropagation()}>
            <form
              action="/shop"
              method="get"
              onSubmit={() => setSearchOpen(false)}
              className="flex items-center gap-3 border-b-2 border-bone pb-3"
            >
              <Search className="h-6 w-6 shrink-0 text-blood" />
              <input
                ref={inputRef}
                name="q"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search gloves, wraps, bags…"
                className="w-full bg-transparent font-display text-2xl font-bold uppercase tracking-wide text-bone placeholder:text-bone-500 focus:outline-none sm:text-4xl"
                autoComplete="off"
              />
              <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search" className="grid h-10 w-10 place-items-center text-bone">
                <X className="h-6 w-6" />
              </button>
            </form>

            <div className="mt-6 max-h-[70vh] overflow-y-auto">
              {query.trim().length < 2 && (
                <div>
                  <p className="eyebrow mb-3">Popular categories</p>
                  <div className="flex flex-wrap gap-2">
                    {categories.slice(0, 6).map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/shop?category=${cat.slug}`}
                        className="border border-ink-500 px-4 py-2 font-display text-sm font-bold uppercase tracking-wider text-bone hover:border-blood hover:text-blood"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {searching && <p className="text-sm text-bone-400">Searching…</p>}

              {!searching && query.trim().length >= 2 && (
                <>
                  {results.categories.length > 0 && (
                    <div className="mb-6">
                      <p className="eyebrow mb-2">Categories</p>
                      <div className="flex flex-wrap gap-2">
                        {results.categories.map((cat) => (
                          <Link key={cat.slug} href={`/shop?category=${cat.slug}`} className="border border-ink-500 px-3 py-1.5 font-display text-sm font-bold uppercase text-bone">
                            {cat.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                  {results.products.length === 0 ? (
                    <p className="text-bone-400">No products match “{query}”. Try a different term.</p>
                  ) : (
                    <ul className="divide-y divide-ink-600 border-y border-ink-600">
                      {results.products.map((p) => (
                        <li key={p.id}>
                          <Link href={`/product/${p.slug}`} className="flex items-center gap-4 py-3 hover:bg-ink-800">
                            <img src={mediaUrl(p.image)} alt="" className="h-16 w-16 shrink-0 bg-bone-200 object-cover" />
                            <div className="min-w-0 flex-1">
                              <p className="font-display text-lg font-bold uppercase leading-tight text-bone">{p.name}</p>
                              <p className="truncate text-xs text-bone-400">{p.category}</p>
                            </div>
                            <span className="font-display text-lg font-bold text-bone">{formatMoney(p.price, currency)}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
