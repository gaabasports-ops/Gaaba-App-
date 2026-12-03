import fs from 'node:fs';
import path from 'node:path';
import { getDb, uploadDir } from '../db';
import { createNotification } from '../data/admin';
import { recalcProductRating } from '../data/products';
import { slugify } from '../format';
import { HttpError } from '../http';
import { hashPassword } from '../password';
import { getSettings } from '../settings';
import type { ResourceDef } from './resources';

type Data = Record<string, unknown>;

interface SaveContext {
  id?: number;
  existing?: Data;
  adminId?: number;
}

const now = () => new Date().toISOString().replace('T', ' ').slice(0, 19);

function ensureUniqueSlug(table: string, slug: string, id?: number): string {
  const db = getDb();
  let candidate = slug || `item-${Date.now()}`;
  let n = 1;
  while (true) {
    const row = db.prepare(`SELECT id FROM ${table} WHERE slug = ?`).get(candidate) as { id: number } | undefined;
    if (!row || (id && row.id === id)) return candidate;
    n += 1;
    candidate = `${slug}-${n}`;
  }
}

function computeCompareAt(items: unknown): number {
  if (!Array.isArray(items)) return 0;
  const db = getDb();
  let total = 0;
  for (const item of items as { product_id: number; quantity: number }[]) {
    const row = db.prepare('SELECT price, sale_price FROM products WHERE id = ?').get(Number(item.product_id)) as
      | { price: number; sale_price: number | null }
      | undefined;
    if (row) total += (row.sale_price ?? row.price) * (Number(item.quantity) || 1);
  }
  return Math.round(total * 100) / 100;
}

export function beforeSave(resource: ResourceDef, data: Data, ctx: SaveContext = {}): Data {
  const out: Data = { ...data };
  const db = getDb();

  switch (resource.key) {
    case 'products':
    case 'categories':
    case 'bundles':
    case 'kit_levels':
    case 'blog':
    case 'policies':
    case 'catalogs':
      if (typeof out.slug === 'string') out.slug = ensureUniqueSlug(resource.table, slugify(out.slug), ctx.id);
      break;
    default:
      break;
  }

  switch (resource.key) {
    case 'products':
      out.updated_at = now();
      break;
    case 'discounts':
      if (typeof out.code === 'string') out.code = out.code.trim().toUpperCase();
      break;
    case 'bundles':
      if (Array.isArray(out.items)) out.compare_at_price = computeCompareAt(out.items);
      break;
    case 'catalogs': {
      if (typeof out.file === 'string' && out.file) {
        const abs = path.join(uploadDir(), out.file);
        if (!fs.existsSync(abs)) throw new HttpError('The uploaded PDF could not be found.', 400);
        const stat = fs.statSync(abs);
        out.file_path = out.file;
        out.file_name = path.basename(out.file);
        out.file_size = stat.size;
        out.source = 'uploaded';
        out.published_at = now();
      }
      delete out.file;
      if (typeof out.filter === 'string' && ctx.id && out.filter !== ctx.existing?.filter) {
        // The product selection changed, so the generated PDF must be rebuilt.
        out.published_at = now();
      }
      break;
    }
    case 'customers':
    case 'admin_users': {
      const password = out.password;
      delete out.password;
      const version = Number(ctx.existing?.session_version) || 1;
      if (typeof password === 'string' && password.length >= 8) {
        out.password_hash = hashPassword(password);
        out.session_version = version + 1;
      }
      if (resource.key === 'admin_users') {
        if (ctx.id && ctx.id === ctx.adminId) {
          if (out.is_active === 0) throw new HttpError('You cannot deactivate your own account.', 400);
          if (typeof out.role === 'string' && ctx.existing?.role && out.role !== ctx.existing.role) {
            throw new HttpError('You cannot change your own role.', 400);
          }
        }
        if (typeof out.role === 'string' && ctx.existing?.role === 'owner' && out.role !== 'owner') {
          const owners = (db.prepare("SELECT COUNT(*) AS c FROM admin_users WHERE role = 'owner' AND is_active = 1").get() as { c: number }).c;
          if (owners <= 1) throw new HttpError('There must be at least one active owner.', 400);
        }
        if (typeof out.role === 'string' && ctx.existing?.role && out.role !== ctx.existing.role) {
          out.session_version = version + 1;
        }
      }
      break;
    }
    case 'messages':
      if (typeof out.email === 'string') delete out.email;
      break;
    default:
      break;
  }

  return out;
}

export function afterSave(resource: ResourceDef, data: Data, ctx: { id?: number; previousProductId?: number } = {}) {
  if (resource.key === 'reviews') {
    const ids = new Set<number>();
    if (data.product_id) ids.add(Number(data.product_id));
    if (ctx.previousProductId) ids.add(Number(ctx.previousProductId));
    for (const id of ids) recalcProductRating(id);
  }
  if (resource.key === 'products' && ctx.id && data.stock !== undefined) {
    notifyLowStock(Number(ctx.id));
  }
}

/** Raises a single unread notification when an admin pushes a product to or below the threshold. */
function notifyLowStock(productId: number) {
  const db = getDb();
  const threshold = Number(getSettings().system.low_stock_threshold) || 5;
  const product = db.prepare('SELECT id, name, sku, stock FROM products WHERE id = ?').get(productId) as
    | { id: number; name: string; sku: string; stock: number }
    | undefined;
  if (!product || product.stock > threshold) return;
  const link = `/admin/products?q=${encodeURIComponent(product.sku)}`;
  const existing = db.prepare("SELECT id FROM notifications WHERE type = 'stock' AND link = ? AND is_read = 0").get(link);
  if (existing) return;
  createNotification('stock', `Low stock: ${product.name}`, `${product.stock} left (threshold ${threshold}).`, link);
}

export function beforeDelete(resource: ResourceDef, id: number, adminId: number) {
  const db = getDb();
  if (resource.key === 'admin_users') {
    if (id === adminId) throw new HttpError('You cannot delete your own account.', 400);
    const row = db.prepare('SELECT role FROM admin_users WHERE id = ?').get(id) as { role: string } | undefined;
    if (row?.role === 'owner') {
      const owners = (db.prepare("SELECT COUNT(*) AS c FROM admin_users WHERE role = 'owner' AND is_active = 1").get() as { c: number }).c;
      if (owners <= 1) throw new HttpError('There must be at least one active owner.', 400);
    }
  }
  if (resource.key === 'customers') {
    const row = db.prepare('SELECT id FROM customers WHERE id = ?').get(id);
    if (!row) throw new HttpError('Customer not found', 404);
  }
}

export function afterDelete(resource: ResourceDef, row: Data) {
  if (resource.key === 'reviews' && row.product_id) recalcProductRating(Number(row.product_id));
}
