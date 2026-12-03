'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Download, Eye, FileText } from 'lucide-react';
import { formatBytes, formatDate, mediaUrl } from '@/lib/format';
import type { Catalog } from '@/lib/types';

const PdfViewer = dynamic(() => import('./PdfViewer'), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-bone-400">Loading preview…</div>,
});

export function CatalogsClient({ catalogs, initialPreviewId }: { catalogs: Catalog[]; initialPreviewId?: number }) {
  const [previewId, setPreviewId] = useState<number | null>(
    initialPreviewId && catalogs.some((c) => c.id === initialPreviewId) ? initialPreviewId : null,
  );
  const featured = catalogs.find((c) => c.is_featured === 1) || catalogs[0];
  const preview = catalogs.find((c) => c.id === previewId) || null;

  return (
    <>
      {featured && (
        <section className="border-b border-ink-600 bg-ink-800 py-12 lg:py-16">
          <div className="shell grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] overflow-hidden bg-ink-700">
                {featured.cover_image && <img src={mediaUrl(featured.cover_image)} alt="" className="h-full w-full object-cover" />}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                <span className="absolute left-4 top-4 bg-blood px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-white">
                  Featured · Newest
                </span>
              </div>
            </div>
            <div className="lg:col-span-7">
              <p className="eyebrow">PDF catalog</p>
              <h2 className="display-md mt-2 text-bone sm:text-5xl">{featured.title}</h2>
              <p className="mt-4 max-w-xl text-bone-300">{featured.description}</p>
              <p className="mt-4 text-sm text-bone-400">
                Version {featured.version || '1.0'} · {featured.page_count || '—'} pages · {formatBytes(featured.file_size)} · Published{' '}
                {formatDate(featured.published_at)}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={() => setPreviewId(featured.id)} className="btn-bone btn-md">
                  <Eye className="h-5 w-5" />
                  Preview in browser
                </button>
                <a href={`/api/catalogs/${featured.id}/download?download=1`} className="btn-primary btn-md">
                  <Download className="h-5 w-5" />
                  Download PDF
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="shell py-12 lg:py-16">
        <p className="eyebrow">Library</p>
        <h2 className="display-md mt-2 text-bone">All catalogs — newest first</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {catalogs.map((catalog) => (
            <article key={catalog.id} className="flex flex-col border border-ink-600 bg-ink-800">
              <div className="relative aspect-[16/10] overflow-hidden bg-ink-700">
                {catalog.cover_image ? (
                  <img src={mediaUrl(catalog.cover_image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <div className="grid h-full place-items-center">
                    <FileText className="h-10 w-10 text-ink-500" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 font-display text-xs font-bold uppercase tracking-eyebrow text-bone">
                  {catalog.version || '1.0'} · {formatBytes(catalog.file_size)}
                </span>
                {catalog.is_featured === 1 && (
                  <span className="absolute right-3 top-3 bg-blood px-2 py-0.5 font-display text-[11px] font-bold uppercase tracking-wider text-white">
                    Featured
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-display text-2xl font-bold uppercase leading-tight text-bone">{catalog.title}</h3>
                  <p className="mt-2 text-sm text-bone-400">{catalog.description}</p>
                  <p className="mt-3 text-xs text-bone-500">
                    {catalog.page_count || '—'} pages · Updated {formatDate(catalog.published_at)}
                  </p>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setPreviewId(catalog.id)} className="btn-outline btn-sm">
                    <Eye className="h-4 w-4" />
                    Preview
                  </button>
                  <a href={`/api/catalogs/${catalog.id}/download?download=1`} className="btn-primary btn-sm">
                    <Download className="h-4 w-4" />
                    Download
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {preview && (
        <div className="fixed inset-0 z-50 bg-ink/90 backdrop-blur-sm">
          <div className="mx-auto h-full max-w-5xl">
            <PdfViewer
              url={`/api/catalogs/${preview.id}/download`}
              downloadUrl={`/api/catalogs/${preview.id}/download?download=1`}
              title={preview.title}
              onClose={() => setPreviewId(null)}
            />
          </div>
        </div>
      )}
    </>
  );
}
