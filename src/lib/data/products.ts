import { getDb } from '../db';
import { safeJsonParse } from '../format';
import type { Category, ColorOption, Product, Spec } from '../types';

type Row = Record<string, unknown>;

export function mapProduct(row: Row): Product {
  return {
    ...(row as unknown as Product),
    images: safeJsonParse<string[]>(row.images, []),
    sizes: safeJsonParse<string[]>(row.sizes, []),
    colors: safeJsonParse<ColorOption[]>(row.colors, []),
    specs: safeJsonParse<Spec[]>(row.specs, []),
    sale_price: row.sale_price === null || row.sale_price === undefined ? null : Number(row.sale_price),
    price: Number(row.price || 0),
    stock: Number(row.stock || 0),
    rating_avg: Number(row.rating_avg || 0),
    rating_count: Number(row.rating_count || 0),
  };
}

export interface ProductFilters {
  category?: string;
  q?: string;
  size?: string;
  color?: string;
  min?: number;
  max?: number;
  sale?: boolean;
  inStock?: boolean;
  featured?: boolean;
  isNew?: boolean;
  sort?: string;
  page?: number;
  pageSize?: number;
  includeInactive?: boolean;
}

const SORTS: Record<string, string> = {
  featured: 'p.is_featured DESC, p.sort_order ASC, p.id DESC',
  newest: 'p.is_new DESC, p.created_at DESC, p.id DESC',
  'price-asc': 'COALESCE(p.sale_price, p.price) ASC, p.id DESC',
  'price-desc': 'COALESCE(p.sale_price, p.price) DESC, p.id DESC',
  name: 'p.name ASC',
};

export function listProducts(filters: ProductFilters = {}) {
  const db = getDb();
  const where: string[] = [];
  const params: unknown[] = [];

  if (!filters.includeInactive) where.push('p.is_active = 1');
  if (filters.category) {
    where.push('c.slug = ?');
    params.push(filters.category);
  }
  if (filters.q) {
    where.push('(p.name LIKE ? OR p.subtitle LIKE ? OR p.description LIKE ? OR p.sku LIKE ? OR c.name LIKE ?)');
    const like = `%${filters.q}%`;
    params.push(like, like, like, like, like);
  }
  if (filters.size) {
    where.push('EXISTS (SELECT 1 FROM json_each(p.sizes) WHERE value = ?)');
    params.push(filters.size);
  }
  if (filters.color) {
    where.push("EXISTS (SELECT 1 FROM json_each(p.colors) WHERE json_extract(value, '$.name') = ?)");
    params.push(filters.color);
  }
  if (typeof filters.min === 'number' && !Number.isNaN(filters.min)) {
    where.push('COALESCE(p.sale_price, p.price) >= ?');
    params.push(filters.min);
  }
  if (typeof filters.max === 'number' && !Number.isNaN(filters.max)) {
    where.push('COALESCE(p.sale_price, p.price) <= ?');
    params.push(filters.max);
  }
  if (filters.sale) where.push('(p.sale_price IS NOT NULL AND p.sale_price < p.price)');
  if (filters.inStock) where.push('p.stock > 0');
  if (filters.featured) where.push('p.is_featured = 1');
  if (filters.isNew) where.push('p.is_new = 1');

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const orderSql = SORTS[filters.sort || 'featured'] || SORTS.featured;
  const pageSize = Math.min(Math.max(filters.pageSize || 12, 1), 100);
  const page = Math.max(filters.page || 1, 1);

  const total = (
    db
      .prepare(`SELECT COUNT(*) AS c FROM products p LEFT JOIN categories c ON c.id = p.category_id ${whereSql}`)
      .get(...params) as { c: number }
  ).c;

  const rows = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
       ${whereSql}
       ORDER BY ${orderSql}
       LIMIT ? OFFSET ?`,
    )
    .all(...params, pageSize, (page - 1) * pageSize) as Row[];

  return {
    items: rows.map(mapProduct),
    total,
    page,
    pageSize,
    pages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export function getProductBySlug(slug: string, includeInactive = false): Product | null {
  const row = getDb()
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.slug = ? ${includeInactive ? '' : 'AND p.is_active = 1'}`,
    )
    .get(slug) as Row | undefined;
  return row ? mapProduct(row) : null;
}

export function getProductById(id: number, includeInactive = false): Product | null {
  const row = getDb()
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = ? ${includeInactive ? '' : 'AND p.is_active = 1'}`,
    )
    .get(id) as Row | undefined;
  return row ? mapProduct(row) : null;
}

export function getProductsByIds(ids: number[], includeInactive = false): Product[] {
  if (!ids.length) return [];
  const placeholders = ids.map(() => '?').join(',');
  const rows = getDb()
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id IN (${placeholders}) ${includeInactive ? '' : 'AND p.is_active = 1'}`,
    )
    .all(...ids) as Row[];
  const byId = new Map(rows.map((r) => [Number(r.id), mapProduct(r)]));
  return ids.map((id) => byId.get(id)).filter((p): p is Product => Boolean(p));
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.is_active = 1 AND p.id != ? AND p.category_id IS ?
       ORDER BY p.is_featured DESC, p.id DESC LIMIT ?`,
    )
    .all(product.id, product.category_id, limit) as Row[];
  let items = rows.map(mapProduct);
  if (items.length < limit) {
    const more = db
      .prepare(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug
         FROM products p LEFT JOIN categories c ON c.id = p.category_id
         WHERE p.is_active = 1 AND p.id != ? AND p.id NOT IN (${items.map(() => '?').join(',') || '0'})
         ORDER BY p.is_featured DESC, p.id DESC LIMIT ?`,
      )
      .all(product.id, ...items.map((i) => i.id), limit - items.length) as Row[];
    items = [...items, ...more.map(mapProduct)];
  }
  return items;
}

export function searchProducts(q: string, limit = 8): Product[] {
  const like = `%${q}%`;
  const rows = getDb()
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.is_active = 1 AND (p.name LIKE ? OR p.subtitle LIKE ? OR p.sku LIKE ? OR c.name LIKE ?)
       ORDER BY p.is_featured DESC, p.name ASC LIMIT ?`,
    )
    .all(like, like, like, like, limit) as Row[];
  return rows.map(mapProduct);
}

export function getFacets() {
  const rows = getDb().prepare('SELECT sizes, colors, price, sale_price FROM products WHERE is_active = 1').all() as Row[];
  const sizes = new Set<string>();
  const colors = new Set<string>();
  let min = Infinity;
  let max = 0;
  for (const row of rows) {
    for (const s of safeJsonParse<string[]>(row.sizes, [])) if (s) sizes.add(s);
    for (const c of safeJsonParse<ColorOption[]>(row.colors, [])) if (c?.name) colors.add(c.name);
    const price = Number(row.sale_price ?? row.price ?? 0);
    if (price > 0) {
      min = Math.min(min, price);
      max = Math.max(max, price);
    }
  }
  return {
    sizes: [...sizes],
    colors: [...colors],
    priceRange: { min: Number.isFinite(min) ? Math.floor(min) : 0, max: max > 0 ? Math.ceil(max) : 0 },
  };
}

export function listCategories({ activeOnly = true, featuredOnly = false } = {}): Category[] {
  const where = [
    activeOnly ? 'c.is_active = 1' : '',
    featuredOnly ? 'c.is_featured = 1' : '',
  ]
    .filter(Boolean)
    .join(' AND ');
  return getDb()
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = 1) AS product_count
       FROM categories c ${where ? `WHERE ${where}` : ''}
       ORDER BY c.sort_order ASC, c.name ASC`,
    )
    .all() as Category[];
}

export function getCategoryBySlug(slug: string): Category | null {
  return (getDb().prepare('SELECT * FROM categories WHERE slug = ?').get(slug) as Category | undefined) || null;
}

export function recalcProductRating(productId: number) {
  const db = getDb();
  const row = db
    .prepare('SELECT COUNT(*) AS c, AVG(rating) AS avg FROM reviews WHERE product_id = ? AND is_approved = 1')
    .get(productId) as { c: number; avg: number | null };
  db.prepare('UPDATE products SET rating_avg = ?, rating_count = ? WHERE id = ?').run(
    row.avg ? Math.round(row.avg * 10) / 10 : 0,
    row.c,
    productId,
  );
}
