import { getDb } from '../db';
import { safeJsonParse } from '../format';
import { getProductsByIds } from './products';
import type {
  Banner,
  BlogPost,
  Bundle,
  BundleItem,
  BundleWithProducts,
  Campaign,
  Faq,
  KitLevel,
  Policy,
  Review,
  ShowcaseItem,
  Spec,
} from '../types';

type Row = Record<string, unknown>;

const mapBundle = (row: Row): Bundle => ({
  ...(row as unknown as Bundle),
  items: safeJsonParse<BundleItem[]>(row.items, []),
  bundle_price: Number(row.bundle_price || 0),
  compare_at_price: Number(row.compare_at_price || 0),
});

export function hydrateBundles(bundles: Bundle[]): BundleWithProducts[] {
  const ids = [...new Set(bundles.flatMap((b) => b.items.map((i) => Number(i.product_id)).filter(Boolean)))];
  const products = getProductsByIds(ids);
  const byId = new Map(products.map((p) => [p.id, p]));
  return bundles.map((bundle) => {
    const lines = bundle.items
      .map((item) => {
        const product = byId.get(Number(item.product_id));
        return product ? { product, quantity: Math.max(1, Number(item.quantity) || 1) } : null;
      })
      .filter((x): x is { product: (typeof products)[number]; quantity: number } => Boolean(x));
    const compare = lines.reduce((sum, l) => sum + (l.product.sale_price ?? l.product.price) * l.quantity, 0);
    return {
      ...bundle,
      products: lines,
      compare_at_price: compare,
      savings: Math.max(0, compare - bundle.bundle_price),
    };
  });
}

export function listBundles({ level, activeOnly = true }: { level?: string; activeOnly?: boolean } = {}): BundleWithProducts[] {
  const where = [
    activeOnly ? 'is_active = 1' : '',
    level ? 'level = ?' : '',
  ].filter(Boolean);
  const params = level ? [level] : [];
  const rows = getDb()
    .prepare(`SELECT * FROM bundles ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY sort_order ASC, id ASC`)
    .all(...params) as Row[];
  return hydrateBundles(rows.map(mapBundle));
}

export function getBundleBySlug(slug: string): BundleWithProducts | null {
  const row = getDb().prepare('SELECT * FROM bundles WHERE slug = ? AND is_active = 1').get(slug) as Row | undefined;
  if (!row) return null;
  return hydrateBundles([mapBundle(row)])[0] || null;
}

export function getBundleById(id: number): BundleWithProducts | null {
  const row = getDb().prepare('SELECT * FROM bundles WHERE id = ?').get(id) as Row | undefined;
  if (!row) return null;
  return hydrateBundles([mapBundle(row)])[0] || null;
}

export function listKitLevels(): KitLevel[] {
  return getDb().prepare('SELECT * FROM kit_levels WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all() as KitLevel[];
}

export function listBanners(placement?: string): Banner[] {
  return getDb()
    .prepare(
      `SELECT * FROM banners WHERE is_active = 1 ${placement ? 'AND placement = ?' : ''} ORDER BY sort_order ASC, id ASC`,
    )
    .all(...(placement ? [placement] : [])) as Banner[];
}

function isLive(row: { starts_at?: string; ends_at?: string }) {
  const now = new Date().toISOString().slice(0, 10);
  const starts = row.starts_at ? row.starts_at.slice(0, 10) : '';
  const ends = row.ends_at ? row.ends_at.slice(0, 10) : '';
  if (starts && starts > now) return false;
  if (ends && ends < now) return false;
  return true;
}

export function listCampaigns(placement?: string): Campaign[] {
  const rows = getDb()
    .prepare(
      `SELECT * FROM campaigns WHERE is_active = 1 ${placement ? 'AND placement = ?' : ''} ORDER BY sort_order ASC, id ASC`,
    )
    .all(...(placement ? [placement] : [])) as Campaign[];
  return rows.filter(isLive);
}

export function listBlogPosts({ category, limit }: { category?: string; limit?: number } = {}): BlogPost[] {
  const db = getDb();
  const where = ['is_published = 1'];
  const params: unknown[] = [];
  if (category) {
    where.push('category = ?');
    params.push(category);
  }
  const sql = `SELECT * FROM blog_posts WHERE ${where.join(' AND ')} ORDER BY published_at DESC, id DESC${limit ? ' LIMIT ?' : ''}`;
  if (limit) params.push(limit);
  return db.prepare(sql).all(...params) as BlogPost[];
}

export function getBlogPost(slug: string): BlogPost | null {
  return (getDb().prepare('SELECT * FROM blog_posts WHERE slug = ? AND is_published = 1').get(slug) as BlogPost | undefined) || null;
}

export function listBlogCategories(): string[] {
  const rows = getDb().prepare('SELECT DISTINCT category FROM blog_posts WHERE is_published = 1 ORDER BY category').all() as {
    category: string;
  }[];
  return rows.map((r) => r.category).filter(Boolean);
}

export function listFaqs(): Faq[] {
  return getDb().prepare('SELECT * FROM faqs WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all() as Faq[];
}

export function listPolicies(): Policy[] {
  return getDb().prepare('SELECT * FROM policies WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all() as Policy[];
}

export function getPolicy(slug: string): Policy | null {
  return (getDb().prepare('SELECT * FROM policies WHERE slug = ? AND is_active = 1').get(slug) as Policy | undefined) || null;
}

export function listShowcase(type?: string): ShowcaseItem[] {
  const rows = getDb()
    .prepare(`SELECT * FROM showcase_items WHERE is_active = 1 ${type ? 'AND type = ?' : ''} ORDER BY sort_order ASC, id ASC`)
    .all(...(type ? [type] : [])) as Row[];
  return rows.map((row) => ({ ...(row as unknown as ShowcaseItem), stats: safeJsonParse<Spec[]>(row.stats, []) }));
}

export function listReviews({
  productId,
  featuredOnly = false,
  limit,
}: { productId?: number; featuredOnly?: boolean; limit?: number } = {}): Review[] {
  const where = ['r.is_approved = 1'];
  const params: unknown[] = [];
  if (productId) {
    where.push('r.product_id = ?');
    params.push(productId);
  }
  if (featuredOnly) where.push('r.is_featured = 1');
  const sql = `SELECT r.*, p.name AS product_name, p.slug AS product_slug
     FROM reviews r LEFT JOIN products p ON p.id = r.product_id
     WHERE ${where.join(' AND ')}
     ORDER BY r.is_featured DESC, r.created_at DESC, r.id DESC${limit ? ' LIMIT ?' : ''}`;
  if (limit) params.push(limit);
  return getDb().prepare(sql).all(...params) as Review[];
}
