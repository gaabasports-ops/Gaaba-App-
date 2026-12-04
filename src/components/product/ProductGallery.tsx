'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { cn, mediaUrl } from '@/lib/format';

const FALLBACK = '/seed/placeholder.jpg';

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const list = images.length ? images : [FALLBACK];
  const [active, setActive] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [hover, setHover] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  useEffect(() => {
    if (!zoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
      if (e.key === 'ArrowRight') setActive((i) => (i + 1) % list.length);
      if (e.key === 'ArrowLeft') setActive((i) => (i - 1 + list.length) % list.length);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [zoomOpen, list.length]);

  const src = (index: number) => (list[index] === FALLBACK ? FALLBACK : mediaUrl(list[index]));

  return (
    <div>
      <button
        type="button"
        aria-label={`Zoom in on ${name}`}
        className="group relative block w-full cursor-zoom-in overflow-hidden bg-bone-200"
        onClick={() => {
          setScale(1);
          setZoomOpen(true);
        }}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setOrigin({
            x: ((e.clientX - rect.left) / rect.width) * 100,
            y: ((e.clientY - rect.top) / rect.height) * 100,
          });
        }}
      >
        <img
          src={src(active)}
          alt={name}
          className="h-full w-full object-cover transition-transform duration-200 ease-out"
          style={{ transform: hover ? 'scale(1.7)' : 'scale(1)', transformOrigin: `${origin.x}% ${origin.y}%` }}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = FALLBACK;
          }}
        />
        <span className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-2 bg-ink/85 px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-bone">
          <Maximize2 className="h-3.5 w-3.5 text-blood" />
          Click to zoom
        </span>
      </button>

      {list.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
          {list.map((image, i) => (
            <button
              key={`${image}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`View photo ${i + 1}`}
              className={cn(
                'aspect-square overflow-hidden border-2 bg-bone-200 transition-colors',
                i === active ? 'border-blood' : 'border-transparent hover:border-ink-500',
              )}
            >
              <img src={src(i)} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {zoomOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-ink/95 backdrop-blur">
          <div className="flex items-center justify-between border-b border-ink-600 px-4 py-3">
            <p className="font-display text-lg font-bold uppercase tracking-wide text-bone">
              {name} <span className="text-bone-500">— {active + 1} / {list.length}</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setScale((s) => Math.max(1, s - 0.5))}
                aria-label="Zoom out"
                className="grid h-10 w-10 place-items-center border border-ink-500 text-bone hover:border-bone"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="w-12 text-center font-display text-sm font-bold text-bone">{scale.toFixed(1)}×</span>
              <button
                type="button"
                onClick={() => setScale((s) => Math.min(4, s + 0.5))}
                aria-label="Zoom in"
                className="grid h-10 w-10 place-items-center border border-ink-500 text-bone hover:border-bone"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                aria-label="Close zoom"
                className="ml-2 grid h-10 w-10 place-items-center text-bone hover:text-blood"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-4">
            <div className="mx-auto" style={{ width: `min(${scale * 100}%, ${scale * 1100}px)` }}>
              <img src={src(active)} alt={name} className="h-auto w-full select-none" draggable={false} />
            </div>
          </div>

          {list.length > 1 && (
            <div className="flex items-center justify-center gap-4 border-t border-ink-600 py-3">
              <button
                type="button"
                onClick={() => setActive((i) => (i - 1 + list.length) % list.length)}
                aria-label="Previous photo"
                className="grid h-10 w-10 place-items-center border border-ink-500 text-bone hover:border-bone"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <span className="font-display text-sm font-bold uppercase tracking-wider text-bone-400">Scroll or pinch to pan</span>
              <button
                type="button"
                onClick={() => setActive((i) => (i + 1) % list.length)}
                aria-label="Next photo"
                className="grid h-10 w-10 place-items-center border border-ink-500 text-bone hover:border-bone"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
