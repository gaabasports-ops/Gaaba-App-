import { getDb } from '../db';
import { getSettings } from '../settings';
import { catalogDownloadSeries, totalCatalogDownloads } from './catalogs';
import type { Order, Product } from '../types';

type Row = Record<string, unknown>;

export function getDashboard() {
  const db = getDb();
  const settings = getSettings();

  const totals = db
    .prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total ELSE 0 END), 0) AS revenue,
         COUNT(*) AS orders,
         COALESCE(SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END), 0) AS pending,
         COALESCE(SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END), 0) AS shipped
       FROM orders`,
    )
    .get() as { revenue: number; orders: number; pending: number; shipped: number };

  const customers = (db.prepare('SELECT COUNT(*) AS c FROM customers').get() as { c: number }).c;
  const products = (db.prepare('SELECT COUNT(*) AS c FROM products WHERE is_active = 1').get() as { c: number }).c;
  const unread = (db.prepare('SELECT COUNT(*) AS c FROM notifications WHERE is_read = 0').get() as { c: number }).c;
  const messages = (db.prepare("SELECT COUNT(*) AS c FROM contact_messages WHERE status = 'new'").get() as { c: number }).c;
  const pendingReviews = (db.prepare('SELECT COUNT(*) AS c FROM reviews WHERE is_approved = 0').get() as { c: number }).c;

  const statusRows = db.prepare('SELECT status, COUNT(*) AS c, COALESCE(SUM(total), 0) AS t FROM orders GROUP BY status').all() as {
    status: string;
    c: number;
    t: number;
  }[];

  const days = 14;
  const salesRows = db
    .prepare(
      `SELECT date(created_at) AS d, COALESCE(SUM(total), 0) AS revenue, COUNT(*) AS orders
       FROM orders WHERE status != 'cancelled' AND created_at >= datetime('now', ?) GROUP BY date(created_at)`,
    )
    .all(`-${days} days`) as { d: string; revenue: number; orders: number }[];
  const salesMap = new Map(salesRows.map((r) => [r.d, r]));
  const salesSeries: { date: string; revenue: number; orders: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    const row = salesMap.get(d);
    salesSeries.push({ date: d, revenue: row ? Number(row.revenue) : 0, orders: row ? Number(row.orders) : 0 });
  }

  const recentOrders = db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 8').all() as Order[];

  const threshold = Number(settings.system.low_stock_threshold) || 5;
  const lowStock = db
    .prepare('SELECT * FROM products WHERE is_active = 1 AND stock <= ? ORDER BY stock ASC, name ASC LIMIT 8')
    .all(threshold) as Product[];

  const bestSellers = db
    .prepare(
      `SELECT oi.product_id, oi.name, SUM(oi.quantity) AS qty, SUM(oi.line_total) AS revenue
       FROM order_items oi JOIN orders o ON o.id = oi.order_id
       WHERE o.status != 'cancelled' AND oi.product_id IS NOT NULL
       GROUP BY oi.product_id ORDER BY qty DESC LIMIT 6`,
    )
    .all() as { product_id: number; name: string; qty: number; revenue: number }[];

  return {
    revenue: Number(totals.revenue || 0),
    orders: Number(totals.orders || 0),
    avgOrder: totals.orders ? Number(totals.revenue) / totals.orders : 0,
    pending: Number(totals.pending || 0),
    shipped: Number(totals.shipped || 0),
    customers,
    products,
    unread,
    messages,
    pendingReviews,
    catalogDownloads: totalCatalogDownloads(),
    catalogSeries: catalogDownloadSeries(days),
    statusCounts: statusRows,
    salesSeries,
    recentOrders,
    lowStock,
    bestSellers,
    currency: settings.brand.currency,
  };
}

export function listNotifications(limit = 30) {
  return getDb().prepare('SELECT * FROM notifications ORDER BY id DESC LIMIT ?').all(limit) as {
    id: number;
    type: string;
    title: string;
    message: string;
    link: string;
    is_read: number;
    created_at: string;
  }[];
}

export function unreadNotificationCount(): number {
  return (getDb().prepare('SELECT COUNT(*) AS c FROM notifications WHERE is_read = 0').get() as { c: number }).c;
}

export function createNotification(type: string, title: string, message: string, link = '') {
  getDb().prepare('INSERT INTO notifications (type, title, message, link) VALUES (?, ?, ?, ?)').run(type, title, message, link);
}

/** Used by the generic admin list endpoints. */
export function adminList(
  table: string,
  options: {
    from?: string;
    select?: string;
    q?: string;
    searchColumns?: string[];
    filters?: Record<string, unknown>;
    sort?: string;
    page?: number;
    pageSize?: number;
  },
) {
  const db = getDb();
  const from = options.from || table;
  const select = options.select || '*';
  const validColumns = new Set(
    (db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map((c) => c.name),
  );
  const where: string[] = [];
  const params: unknown[] = [];

  if (options.q && options.searchColumns?.length) {
    where.push(`(${options.searchColumns.map((c) => `${c} LIKE ?`).join(' OR ')})`);
    for (let i = 0; i < options.searchColumns.length; i++) params.push(`%${options.q}%`);
  }
  for (const [column, value] of Object.entries(options.filters || {})) {
    if (value === undefined || value === null || value === '') continue;
    if (typeof value === 'boolean' || value === 'true' || value === 'false' || value === '1' || value === '0') {
      where.push(`${column} = ?`);
      params.push(value === true || value === 'true' || value === '1' ? 1 : 0);
    } else {
      where.push(`${column} = ?`);
      params.push(value);
    }
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const sortMatch = (options.sort || '').trim().match(/^(?:[a-z_]+\.)?([a-z_]+)\s+(asc|desc)$/i);
  const sort = sortMatch && validColumns.has(sortMatch[1]) ? `${sortMatch[1]} ${sortMatch[2].toUpperCase()}` : 'id DESC';
  const pageSize = Math.min(Math.max(options.pageSize || 20, 1), 200);
  const page = Math.max(options.page || 1, 1);

  const total = (db.prepare(`SELECT COUNT(*) AS c FROM ${from} ${whereSql}`).get(...params) as { c: number }).c;
  const items = db
    .prepare(`SELECT ${select} FROM ${from} ${whereSql} ORDER BY ${sort} LIMIT ? OFFSET ?`)
    .all(...params, pageSize, (page - 1) * pageSize) as Row[];

  return { items, total, page, pageSize, pages: Math.max(1, Math.ceil(total / pageSize)) };
}
