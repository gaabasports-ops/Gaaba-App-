'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, ExternalLink, X, ZoomIn, ZoomOut } from 'lucide-react';

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * In-browser PDF preview rendered with PDF.js, so catalogs can be read on
 * phones and tablets where an embedded native viewer is unreliable.
 */
export default function PdfViewer({
  url,
  title,
  downloadUrl,
  onClose,
}: {
  url: string;
  title: string;
  downloadUrl: string;
  onClose?: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [doc, setDoc] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [rendering, setRendering] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setDoc(null);
    (async () => {
      try {
        const pdfjs: any = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.mjs';
        const loaded = await pdfjs.getDocument({ url, isEvalSupported: false }).promise;
        if (cancelled) return;
        setDoc(loaded);
        setPage(1);
        setZoom(1);
        setStatus('ready');
      } catch (err) {
        console.error('[pdf] preview failed', err);
        if (!cancelled) setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [url]);

  useEffect(() => {
    if (!doc || status !== 'ready') return;
    let cancelled = false;
    let task: any;
    (async () => {
      try {
        setRendering(true);
        const pdfPage = await doc.getPage(page);
        if (cancelled) return;
        const base = pdfPage.getViewport({ scale: 1 });
        const available = Math.min((wrapRef.current?.clientWidth || 800) - 24, 900);
        const fit = available / base.width;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = pdfPage.getViewport({ scale: fit * zoom * dpr });
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.width = `${Math.floor(viewport.width / dpr)}px`;
        canvas.style.height = `${Math.floor(viewport.height / dpr)}px`;
        task = pdfPage.render({ canvasContext: ctx, viewport });
        await task.promise;
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException') console.error('[pdf] render failed', err);
      } finally {
        if (!cancelled) setRendering(false);
      }
    })();
    return () => {
      cancelled = true;
      try {
        task?.cancel();
      } catch {
        // Ignore cancellation errors.
      }
    };
  }, [doc, page, zoom, status]);

  const pages = doc?.numPages || 0;

  return (
    <div className="flex h-full flex-col bg-ink">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-600 px-4 py-3">
        <p className="font-display text-lg font-bold uppercase tracking-wide text-bone">{title}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
            aria-label="Zoom out"
            className="grid h-9 w-9 place-items-center border border-ink-500 text-bone hover:border-bone"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="w-12 text-center font-display text-sm font-bold text-bone">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
            aria-label="Zoom in"
            className="grid h-9 w-9 place-items-center border border-ink-500 text-bone hover:border-bone"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <a href={url} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm ml-2 hidden sm:inline-flex">
            <ExternalLink className="h-4 w-4" />
            Open
          </a>
          <a href={downloadUrl} className="btn-primary btn-sm">
            <Download className="h-4 w-4" />
            Download
          </a>
          {onClose && (
            <button type="button" onClick={onClose} aria-label="Close preview" className="grid h-9 w-9 place-items-center text-bone hover:text-blood">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      <div ref={wrapRef} className="flex-1 overflow-auto p-3">
        {status === 'loading' && <p className="py-16 text-center text-bone-400">Loading preview…</p>}
        {status === 'error' && (
          <div className="mx-auto max-w-md py-16 text-center">
            <p className="font-display text-xl font-bold uppercase text-bone">Preview unavailable</p>
            <p className="mt-2 text-sm text-bone-400">This browser cannot render the preview. Download the PDF to view it.</p>
            <a href={downloadUrl} className="btn-primary btn-md mt-6">
              <Download className="h-4 w-4" />
              Download PDF
            </a>
          </div>
        )}
        <canvas ref={canvasRef} className={`mx-auto block max-w-none bg-white ${status === 'ready' ? '' : 'hidden'}`} />
      </div>

      {status === 'ready' && pages > 0 && (
        <div className="flex items-center justify-center gap-4 border-t border-ink-600 py-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            aria-label="Previous page"
            className="grid h-9 w-9 place-items-center border border-ink-500 text-bone hover:border-bone disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-display text-sm font-bold uppercase tracking-wider text-bone">
            Page {page} / {pages}
            {rendering && <span className="ml-2 text-bone-500">…</span>}
          </span>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            aria-label="Next page"
            className="grid h-9 w-9 place-items-center border border-ink-500 text-bone hover:border-bone disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
