import crypto from 'node:crypto';
import { getDb } from '../db';
import { formatMoney, generateOrderNumber, safeJsonParse } from '../format';
import { HttpError } from '../http';
import { getSettings } from '../settings';
import { getBundleById } from './content';
import { getProductById } from './products';
import type { Discount, Order, OrderItem, OrderStatus } from '../types';

export const ORDER_STATUSES: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

const round = (n: number) => Math.round(n * 100) / 100;

export interface CartInputLine {
  type: 'product' | 'bundle';
  productId?: number;
  bundleId?: number;
  variant?: string;
  quantity: number;
}

export interface QuoteComponent {
  productId: number;
  name: string;
  quantity: number;
}

export interface QuoteLine {
  type: 'product' | 'bundle';
  productId: number | null;
  bundleId: number | null;
  name: string;
  sku: string;
  variant: string;
  image: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  components: QuoteComponent[];
}

export interface Quote {
  lines: QuoteLine[];
  subtotal: number;
  itemCount: number;
}

/** Validates cart lines against the database and returns server-side pricing. */
export function quoteCart(items: CartInputLine[]): Quote {
  const lines: QuoteLine[] = [];
  for (const item of items || []) {
    const quantity = Math.max(1, Math.min(99, Math.floor(Number(item.quantity) || 1)));
    if (item.type === 'bundle') {
      const bundle = getBundleById(Number(item.bundleId));
      if (!bundle || !bundle.is_active) throw new HttpError('One of the bundles in your cart is no longer available.', 400);
      if (!bundle.products.length) throw new HttpError(`${bundle.name} has no products assigned.`, 400);
      const components = bundle.products.map((p) => ({
        productId: p.product.id,
        name: p.product.name,
        quantity: p.quantity * quantity,
      }));
      for (const comp of components) {
        const product = getProductById(comp.productId);
        if (!product || product.stock < comp.quantity) {
          throw new HttpError(`Only ${product?.stock ?? 0} × ${comp.name} left in stock for ${bundle.name}.`, 400);
        }
      }
      lines.push({
        type: 'bundle',
        productId: null,
        bundleId: bundle.id,
        name: bundle.name,
        sku: `BUNDLE-${bundle.id}`,
        variant: 'Bundle',
        image: bundle.image || bundle.products[0]?.product.images[0] || '',
        quantity,
        unitPrice: bundle.bundle_price,
        lineTotal: round(bundle.bundle_price * quantity),
        components,
      });
    } else {
      const product = getProductById(Number(item.productId));
      if (!product) throw new HttpError('One of the products in your cart is no longer available.', 400);
      if (product.stock < quantity) throw new HttpError(`Only ${product.stock} × ${product.name} left in stock.`, 400);
      const unitPrice = product.sale_price ?? product.price;
      lines.push({
        type: 'product',
        productId: product.id,
        bundleId: null,
        name: product.name,
        sku: product.sku,
        variant: (item.variant || '').slice(0, 120),
        image: product.images[0] || '',
        quantity,
        unitPrice,
        lineTotal: round(unitPrice * quantity),
        components: [{ productId: product.id, name: product.name, quantity }],
      });
    }
  }
  return {
    lines,
    subtotal: round(lines.reduce((sum, l) => sum + l.lineTotal, 0)),
    itemCount: lines.reduce((sum, l) => sum + l.quantity, 0),
  };
}

export function getDiscountByCode(code: string): Discount | null {
  if (!code) return null;
  return (getDb().prepare('SELECT * FROM discounts WHERE UPPER(code) = UPPER(?)').get(code.trim()) as Discount | undefined) || null;
}

export function evaluateDiscount(code: string, subtotal: number): { discount: Discount; amount: number } {
  const discount = getDiscountByCode(code);
  const currency = getSettings().brand.currency;
  if (!discount || !discount.is_active) throw new HttpError('This promo code is not valid.', 400);
  const today = new Date().toISOString().slice(0, 10);
  if (discount.starts_at && discount.starts_at.slice(0, 10) > today) throw new HttpError('This promo code is not active yet.', 400);
  if (discount.expires_at && discount.expires_at.slice(0, 10) < today) throw new HttpError('This promo code has expired.', 400);
  if (discount.max_uses > 0 && discount.used_count >= discount.max_uses) {
    throw new HttpError('This promo code has reached its limit.', 400);
  }
  if (subtotal < discount.min_order) {
    throw new HttpError(`This code requires a minimum order of ${formatMoney(discount.min_order, currency)}.`, 400);
  }
  const raw = discount.type === 'percent' ? subtotal * (discount.value / 100) : discount.value;
  return { discount, amount: round(Math.min(raw, subtotal)) };
}

export function calcShipping(method: string, subtotal: number) {
  const { shipping } = getSettings();
  if (method === 'express') return round(shipping.express_rate);
  return subtotal >= shipping.free_threshold ? 0 : round(shipping.standard_rate);
}

function mapOrder(row: Record<string, unknown>): Order {
  return {
    ...(row as unknown as Order),
    shipping_address: safeJsonParse(row.shipping_address, {
      address: '',
      city: '',
      state: '',
      postal_code: '',
      country: '',
    }),
  };
}

export function getOrderById(id: number): Order | null {
  const row = getDb().prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  const order = mapOrder(row);
  order.items = getDb().prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC').all(id) as OrderItem[];
  return order;
}

export function getOrderByNumber(orderNumber: string): Order | null {
  const row = getDb().prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber) as Record<string, unknown> | undefined;
  if (!row) return null;
  const order = mapOrder(row);
  order.items = getDb().prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC').all(order.id) as OrderItem[];
  return order;
}

export function getOrderHistory(orderId: number) {
  return getDb()
    .prepare('SELECT * FROM order_status_history WHERE order_id = ? ORDER BY id ASC')
    .all(orderId) as { id: number; status: string; note: string; changed_by: string; created_at: string }[];
}

export function listCustomerOrders(customerId: number): Order[] {
  const rows = getDb()
    .prepare('SELECT * FROM orders WHERE customer_id = ? ORDER BY id DESC')
    .all(customerId) as Record<string, unknown>[];
  return rows.map((row) => {
    const order = mapOrder(row);
    order.items = getDb().prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id) as OrderItem[];
    return order;
  });
}

export interface CreateOrderInput {
  customer: { name: string; email: string; phone: string };
  address: { address: string; city: string; state?: string; postal_code: string; country: string };
  shippingMethod: 'standard' | 'express';
  paymentMethod: 'cod' | 'bank' | 'card';
  items: CartInputLine[];
  discountCode?: string;
  notes?: string;
  customerId?: number | null;
}

export function createOrder(input: CreateOrderInput): Order {
  const db = getDb();
  const settings = getSettings();
  const quote = quoteCart(input.items);
  if (!quote.lines.length) throw new HttpError('Your cart is empty.', 400);

  let discountAmount = 0;
  let discountCode = '';
  if (input.discountCode) {
    const result = evaluateDiscount(input.discountCode, quote.subtotal);
    discountAmount = result.amount;
    discountCode = result.discount.code;
  }

  const shippingCost = calcShipping(input.shippingMethod, quote.subtotal);
  const taxable = Math.max(0, quote.subtotal - discountAmount);
  const tax = round(taxable * ((settings.system.tax_rate || 0) / 100));
  const total = round(taxable + tax + shippingCost);
  const orderNumber = generateOrderNumber();
  const accessToken = crypto.randomBytes(20).toString('hex');
  const paymentStatus = input.paymentMethod === 'card' ? 'paid' : input.paymentMethod === 'bank' ? 'awaiting_transfer' : 'unpaid';
  const threshold = Number(settings.system.low_stock_threshold) || 5;
  const currency = settings.brand.currency;

  const tx = db.transaction(() => {
    let customerId = input.customerId ?? null;
    if (!customerId) {
      const existing = db.prepare('SELECT id FROM customers WHERE LOWER(email) = LOWER(?)').get(input.customer.email) as
        | { id: number }
        | undefined;
      if (existing) customerId = existing.id;
    }

    const info = db
      .prepare(
        `INSERT INTO orders (
          order_number, access_token, customer_id, customer_name, customer_email, customer_phone,
          shipping_address, shipping_method, shipping_cost, subtotal, discount_code, discount_amount,
          tax, total, payment_method, payment_status, status, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      )
      .run(
        orderNumber,
        accessToken,
        customerId,
        input.customer.name,
        input.customer.email,
        input.customer.phone,
        JSON.stringify(input.address),
        input.shippingMethod,
        shippingCost,
        quote.subtotal,
        discountCode,
        discountAmount,
        tax,
        total,
        input.paymentMethod,
        paymentStatus,
        (input.notes || '').slice(0, 1000),
      );
    const orderId = Number(info.lastInsertRowid);

    const insertItem = db.prepare(
      `INSERT INTO order_items (order_id, product_id, bundle_id, name, sku, variant, image, quantity, unit_price, line_total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const line of quote.lines) {
      insertItem.run(
        orderId,
        line.productId,
        line.bundleId,
        line.name,
        line.sku,
        line.variant,
        line.image,
        line.quantity,
        line.unitPrice,
        line.lineTotal,
      );
      for (const comp of line.components) {
        const current = db.prepare('SELECT stock, name FROM products WHERE id = ?').get(comp.productId) as
          | { stock: number; name: string }
          | undefined;
        if (!current || current.stock < comp.quantity) {
          throw new HttpError(`Only ${current?.stock ?? 0} × ${comp.name} left in stock.`, 400);
        }
        const newStock = current.stock - comp.quantity;
        db.prepare("UPDATE products SET stock = ?, updated_at = datetime('now') WHERE id = ?").run(newStock, comp.productId);
        if (newStock <= threshold) {
          const link = `/admin/products?q=${encodeURIComponent(current.name)}`;
          const already = db
            .prepare("SELECT 1 FROM notifications WHERE type = 'inventory' AND link = ? AND is_read = 0")
            .get(link);
          if (!already) {
            db.prepare('INSERT INTO notifications (type, title, message, link) VALUES (?, ?, ?, ?)').run(
              'inventory',
              `Low stock: ${current.name}`,
              `${current.name} is down to ${newStock} unit${newStock === 1 ? '' : 's'}.`,
              link,
            );
          }
        }
      }
    }

    if (discountCode) {
      db.prepare('UPDATE discounts SET used_count = used_count + 1 WHERE UPPER(code) = UPPER(?)').run(discountCode);
    }

    db.prepare('INSERT INTO order_status_history (order_id, status, note, changed_by) VALUES (?, ?, ?, ?)').run(
      orderId,
      'pending',
      'Order placed',
      input.customer.name,
    );
    db.prepare('INSERT INTO notifications (type, title, message, link) VALUES (?, ?, ?, ?)').run(
      'order',
      `New order ${orderNumber}`,
      `${input.customer.name} placed an order for ${formatMoney(total, currency)} (${quote.itemCount} item${quote.itemCount === 1 ? '' : 's'}).`,
      `/admin/orders/${orderId}`,
    );
  });

  tx();
  return getOrderByNumber(orderNumber) as Order;
}

export function updateOrderStatus(
  id: number,
  updates: { status?: OrderStatus; tracking_number?: string; carrier?: string; notes?: string; payment_status?: string },
  changedBy: string,
): Order {
  const db = getDb();
  const existing = getOrderById(id);
  if (!existing) throw new HttpError('Order not found', 404);

  const sets: string[] = ["updated_at = datetime('now')"];
  const params: unknown[] = [];
  if (updates.status && ORDER_STATUSES.includes(updates.status)) {
    sets.push('status = ?');
    params.push(updates.status);
  }
  if (updates.tracking_number !== undefined) {
    sets.push('tracking_number = ?');
    params.push(updates.tracking_number);
  }
  if (updates.carrier !== undefined) {
    sets.push('carrier = ?');
    params.push(updates.carrier);
  }
  if (updates.notes !== undefined) {
    sets.push('notes = ?');
    params.push(updates.notes);
  }
  if (updates.payment_status !== undefined) {
    sets.push('payment_status = ?');
    params.push(updates.payment_status);
  }
  db.prepare(`UPDATE orders SET ${sets.join(', ')} WHERE id = ?`).run(...params, id);

  if (updates.status && updates.status !== existing.status) {
    db.prepare('INSERT INTO order_status_history (order_id, status, note, changed_by) VALUES (?, ?, ?, ?)').run(
      id,
      updates.status,
      updates.tracking_number ? `Tracking: ${updates.tracking_number}` : '',
      changedBy,
    );

    // Cancelling returns the items to stock; re-opening a cancelled order takes them out again.
    const wasCancelled = existing.status === 'cancelled';
    const willCancel = updates.status === 'cancelled';
    if (wasCancelled !== willCancel) {
      const lines = db.prepare('SELECT product_id, bundle_id, quantity FROM order_items WHERE order_id = ?').all(id) as {
        product_id: number | null;
        bundle_id: number | null;
        quantity: number;
      }[];
      db.transaction(() => {
        for (const line of lines) {
          const components: { productId: number; quantity: number }[] = [];
          if (line.product_id) components.push({ productId: line.product_id, quantity: line.quantity });
          if (line.bundle_id) {
            const bundle = db.prepare('SELECT items FROM bundles WHERE id = ?').get(line.bundle_id) as { items: string } | undefined;
            for (const comp of safeJsonParse<{ product_id: number; quantity: number }[]>(bundle?.items, [])) {
              components.push({ productId: Number(comp.product_id), quantity: Number(comp.quantity) * line.quantity });
            }
          }
          for (const comp of components) {
            if (willCancel) {
              db.prepare("UPDATE products SET stock = stock + ?, updated_at = datetime('now') WHERE id = ?").run(comp.quantity, comp.productId);
            } else {
              db.prepare("UPDATE products SET stock = MAX(0, stock - ?), updated_at = datetime('now') WHERE id = ?").run(comp.quantity, comp.productId);
            }
          }
        }
      })();
    }
  }
  return getOrderById(id) as Order;
}
