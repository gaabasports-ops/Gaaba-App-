import fs from 'node:fs';
import path from 'node:path';
import { getDb, uploadDir } from '../db';
import { generateCatalogPdf } from '../catalog-pdf';
import { HttpError } from '../http';
import { getSettings } from '../settings';
import { listProducts } from './products';
import type { Catalog, Product } from '../types';

export function listCatalogs({ activeOnly = true } = {}): Catalog[] {
  return getDb()
    .prepare(
      `SELECT * FROM catalogs ${activeOnly ? 'WHERE is_active = 1' : ''}
       ORDER BY published_at DESC, sort_order ASC, id ASC`,
    )
    .all() as Catalog[];
}

export function getCatalogBySlug(slug: string, activeOnly = true): Catalog | null {
  return (
    (getDb()
      .prepare(`SELECT * FROM catalogs WHERE slug = ? ${activeOnly ? 'AND is_active = 1' : ''}`)
      .get(slug) as Catalog | undefined) || null
  );
}

export function getCatalogById(id: number): Catalog | null {
  return (getDb().prepare('SELECT * FROM catalogs WHERE id = ?').get(id) as Catalog | undefined) || null;
}

/** Picks the products that belong in a generated catalog. */
export function selectCatalogProducts(filter: string): Product[] {
  const equipment = ['punching-bags', 'gym-equipment'];
  switch (filter) {
    case 'all':
      return listProducts({ pageSize: 100, sort: 'featured' }).items;
    case 'equipment':
      return [
        ...listProducts({ category: equipment[0], pageSize: 100 }).items,
        ...listProducts({ category: equipment[1], pageSize: 100 }).items,
      ];
    case 'sale': {
      const sale = listProducts({ sale: true, pageSize: 100 }).items;
      if (sale.length >= 4) return sale;
      const extra = listProducts({ featured: true, pageSize: 100 }).items.filter((p) => !sale.some((s) => s.id === p.id));
      return [...sale, ...extra];
    }
    case 'wholesale':
      return listProducts({ pageSize: 100, sort: 'featured' }).items;
    default:
      return listProducts({ category: filter, pageSize: 100 }).items;
  }
}

function modeFor(catalog: Catalog): 'retail' | 'wholesale' | 'sale' {
  if (catalog.slug.includes('wholesale')) return 'wholesale';
  if (catalog.slug.includes('seasonal') || catalog.slug.includes('sale')) return 'sale';
  return 'retail';
}

const inflight = new Map<number, Promise<Catalog>>();

export async function regenerateCatalog(id: number): Promise<Catalog> {
  const existing = inflight.get(id);
  if (existing) return existing;

  const promise = (async () => {
    const catalog = getCatalogById(id);
    if (!catalog) throw new HttpError('Catalog not found', 404);
    const settings = getSettings();
    const filter = catalog.filter || 'all';
    const products = selectCatalogProducts(filter);
    const result = await generateCatalogPdf(catalog, products, settings, modeFor(catalog));
    getDb()
      .prepare(
        // The publish date is left untouched so that rebuilding a PDF does not
        // reorder the catalog list (newest first is driven by published_at).
        `UPDATE catalogs SET file_path = ?, file_name = ?, file_size = ?, page_count = ?, source = 'generated' WHERE id = ?`,
      )
      .run(result.filePath, result.fileName, result.fileSize, result.pageCount, id);
    return getCatalogById(id) as Catalog;
  })();

  inflight.set(id, promise);
  try {
    return await promise;
  } finally {
    inflight.delete(id);
  }
}

/** Makes sure a generated catalog exists on disk (regenerates it if it is missing). */
export async function ensureCatalogFile(id: number): Promise<Catalog> {
  const catalog = getCatalogById(id);
  if (!catalog) throw new HttpError('Catalog not found', 404);
  if (catalog.file_path && fs.existsSync(path.join(uploadDir(), catalog.file_path))) return catalog;
  if (catalog.source !== 'generated') throw new HttpError('This catalog has no file yet. Upload a PDF in the admin dashboard.', 404);
  return regenerateCatalog(id);
}

export async function ensureAllCatalogFiles() {
  const catalogs = listCatalogs({ activeOnly: false }).filter((c) => c.source === 'generated');
  for (const catalog of catalogs) {
    try {
      await ensureCatalogFile(catalog.id);
    } catch (err) {
      console.error(`[catalog] Could not generate ${catalog.slug}`, err);
    }
  }
}

export function recordCatalogDownload(id: number) {
  const db = getDb();
  db.prepare('UPDATE catalogs SET download_count = download_count + 1 WHERE id = ?').run(id);
  db.prepare('INSERT INTO catalog_downloads (catalog_id) VALUES (?)').run(id);
}

export function totalCatalogDownloads(): number {
  const row = getDb().prepare('SELECT COALESCE(SUM(download_count), 0) AS c FROM catalogs').get() as { c: number };
  return row.c;
}

export function catalogDownloadSeries(days = 14) {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT date(created_at) AS d, COUNT(*) AS c FROM catalog_downloads
       WHERE created_at >= datetime('now', ?) GROUP BY date(created_at)`,
    )
    .all(`-${days} days`) as { d: string; c: number }[];
  const map = new Map(rows.map((r) => [r.d, r.c]));
  const out: { date: string; count: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    out.push({ date: d, count: map.get(d) || 0 });
  }
  return out;
}
