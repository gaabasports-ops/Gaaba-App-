'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { cn, mediaUrl } from '@/lib/format';
import type { Banner } from '@/lib/types';

const USP = [
  { title: 'Fight-Grade Materials', detail: 'Full-grain leather and high-density foams' },
  { title: 'Tested In Real Camps', detail: 'Used by fighters before it ships' },
  { title: 'Worldwide Delivery', detail: 'Tracked shipping, dispatched in 24h' },
];

export function HeroCarousel({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % banners.length), 7000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (!banners.length) return null;
  const active = banners[index] || banners[0];

  return (
    <section className="relative min-h-[78vh] overflow-hidden bg-ink lg:min-h-[88vh]">
      {banners.map((banner, i) => (
        <img
          key={banner.id}
          src={mediaUrl(banner.image)}
          alt=""
          className={cn(
            'absolute inset-0 h-full w-full object-cover object-right transition-opacity duration-1000',
            i === index ? 'opacity-100' : 'opacity-0',
          )}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/50" />

      <div className="shell relative flex min-h-[78vh] flex-col justify-center py-20 lg:min-h-[88vh]">
        <div className="max-w-3xl animate-fade-up">
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-blood" />
            <p className="eyebrow">{active.eyebrow}</p>
          </div>
          <h1 className="display-xl mt-5 text-bone">{active.title}</h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-bone-300 sm:text-lg">{active.subtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={active.cta_link || '/shop'} className="btn-primary btn-lg">
              {active.cta_text || 'Shop Now'}
              <ArrowRight className="h-5 w-5" />
            </Link>
            {active.cta2_text && (
              <Link href={active.cta2_link || '/build-your-kit'} className="btn-outline btn-lg">
                {active.cta2_text}
              </Link>
            )}
          </div>
        </div>

        <div className="mt-14 grid max-w-3xl grid-cols-1 gap-4 border-t border-ink-500 pt-6 sm:grid-cols-3">
          {USP.map((item) => (
            <div key={item.title}>
              <p className="font-display text-lg font-bold uppercase tracking-tight text-bone">{item.title}</p>
              <p className="text-xs text-bone-400">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {banners.length > 1 && (
        <div className="absolute bottom-6 right-6 z-10 flex gap-2">
          {banners.map((banner, i) => (
            <button
              key={banner.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show slide ${i + 1}`}
              className={cn('h-1 w-10 transition-colors', i === index ? 'bg-blood' : 'bg-bone/30 hover:bg-bone/60')}
            />
          ))}
        </div>
      )}
    </section>
  );
}
