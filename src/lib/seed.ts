import fs from 'node:fs';
import path from 'node:path';
import type Database from 'better-sqlite3';
import { seedAssetDir, uploadDir } from './db';
import { hashPassword } from './password';
import * as S from './seed-data';
import { DEFAULT_SETTINGS, flattenSettings } from './settings';

// Deletion order respects foreign keys.
const TABLES = [
  'order_status_history',
  'order_items',
  'catalog_downloads',
  'wishlists',
  'reviews',
  'orders',
  'products',
  'categories',
  'customers',
  'discounts',
  'campaigns',
  'bundles',
  'kit_levels',
  'catalogs',
  'blog_posts',
  'showcase_items',
  'faqs',
  'policies',
  'banners',
  'settings',
  'admin_users',
  'notifications',
  'newsletter_subscribers',
  'contact_messages',
  'email_log',
];

export function isSeeded(db: Database.Database): boolean {
  const row = db.prepare('SELECT COUNT(*) AS c FROM settings').get() as { c: number };
  return row.c > 0;
}

function copyDir(src: string, dest: string) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(from, to);
    } else if (!fs.existsSync(to)) {
      fs.copyFileSync(from, to);
    }
  }
}

/** Copies the placeholder media that ships with the repo into the upload directory. */
export function syncSeedAssets() {
  const src = seedAssetDir();
  if (!fs.existsSync(src)) return;
  copyDir(src, path.join(uploadDir(), 'seed'));
}

const productImages = (base: string) => [1, 2, 3].map((n) => `seed/products/${base}-${n}.jpg`);

export function seedDatabase(db: Database.Database, { reset = false } = {}) {
  syncSeedAssets();

  const tx = db.transaction(() => {
    if (reset) {
      for (const table of TABLES) db.prepare(`DELETE FROM ${table}`).run();
      db.prepare('DELETE FROM sqlite_sequence').run();
    }

    // Settings -----------------------------------------------------------
    const settingStmt = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
    for (const [key, value] of Object.entries(flattenSettings(DEFAULT_SETTINGS as unknown as Record<string, unknown>))) {
      settingStmt.run(key, JSON.stringify(value));
    }

    // Owner account ------------------------------------------------------
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@gaabasport.com').toLowerCase();
    const existingAdmin = db.prepare('SELECT id FROM admin_users WHERE LOWER(email) = ?').get(adminEmail);
    if (!existingAdmin) {
      db.prepare('INSERT INTO admin_users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)').run(
        'Gaaba Owner',
        adminEmail,
        hashPassword(process.env.ADMIN_PASSWORD || 'GaabaAdmin!2026'),
        'owner',
      );
    }

    // Categories ---------------------------------------------------------
    const categoryIds = new Map<string, number>();
    const insertCategory = db.prepare(
      'INSERT INTO categories (slug, name, description, image, sort_order, is_active, is_featured) VALUES (?, ?, ?, ?, ?, 1, ?)',
    );
    S.SEED_CATEGORIES.forEach((cat, i) => {
      const info = insertCategory.run(cat.slug, cat.name, cat.description, cat.image, i + 1, cat.featured ? 1 : 0);
      categoryIds.set(cat.slug, Number(info.lastInsertRowid));
    });

    // Products -----------------------------------------------------------
    const productIds = new Map<string, number>();
    const insertProduct = db.prepare(
      `INSERT INTO products (
        slug, sku, name, subtitle, description, category_id, price, sale_price, images, sizes, colors,
        stock, is_active, is_featured, is_new, badge, specs, delivery_note, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?)`,
    );
    S.SEED_PRODUCTS.forEach((p, i) => {
      const info = insertProduct.run(
        p.slug,
        p.sku,
        p.name,
        p.subtitle,
        p.description,
        categoryIds.get(p.category) ?? null,
        p.price,
        p.sale ?? null,
        JSON.stringify(productImages(p.image)),
        JSON.stringify(p.sizes),
        JSON.stringify(p.colors),
        p.stock,
        p.featured ? 1 : 0,
        p.isNew ? 1 : 0,
        p.badge || '',
        JSON.stringify(p.specs),
        p.delivery || '',
        i + 1,
      );
      productIds.set(p.slug, Number(info.lastInsertRowid));
    });

    // Kit levels & bundles ----------------------------------------------
    const insertLevel = db.prepare('INSERT INTO kit_levels (slug, name, tagline, description, sort_order, is_active) VALUES (?, ?, ?, ?, ?, 1)');
    S.SEED_KIT_LEVELS.forEach((level, i) => insertLevel.run(level.slug, level.name, level.tagline, level.description, i + 1));

    const insertBundle = db.prepare(
      `INSERT INTO bundles (slug, name, level, discipline, description, image, items, bundle_price, compare_at_price, is_active, is_featured, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    );
    const priceBySlug = new Map(S.SEED_PRODUCTS.map((p) => [p.slug, p.sale ?? p.price]));
    S.SEED_BUNDLES.forEach((b, i) => {
      const items = b.items
        .map((item) => ({ product_id: productIds.get(item.product), quantity: item.quantity }))
        .filter((item) => item.product_id);
      const compare = b.items.reduce((sum, item) => sum + (priceBySlug.get(item.product) || 0) * item.quantity, 0);
      insertBundle.run(b.slug, b.name, b.level, b.discipline, b.description, b.image, JSON.stringify(items), b.bundle_price, compare, b.featured ? 1 : 0, i + 1);
    });

    // Discounts & campaigns ---------------------------------------------
    const insertDiscount = db.prepare(
      'INSERT INTO discounts (code, description, type, value, min_order, max_uses, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)',
    );
    for (const d of S.SEED_DISCOUNTS) insertDiscount.run(d.code, d.description, d.type, d.value, d.min_order, d.max_uses);

    const insertCampaign = db.prepare(
      `INSERT INTO campaigns (title, subtitle, badge, description, image, cta_text, cta_link, discount_code, placement, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
    );
    S.SEED_CAMPAIGNS.forEach((c, i) =>
      insertCampaign.run(c.title, c.subtitle, c.badge, c.description, c.image, c.cta_text, c.cta_link, c.discount_code, c.placement, i + 1),
    );

    // Banners ------------------------------------------------------------
    const insertBanner = db.prepare(
      `INSERT INTO banners (placement, eyebrow, title, subtitle, image, cta_text, cta_link, cta2_text, cta2_link, badge, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
    );
    S.SEED_BANNERS.forEach((b, i) =>
      insertBanner.run(b.placement, b.eyebrow, b.title, b.subtitle, b.image, b.cta_text, b.cta_link, b.cta2_text, b.cta2_link, b.badge, i + 1),
    );

    // Catalogs -----------------------------------------------------------
    const insertCatalog = db.prepare(
      `INSERT INTO catalogs (slug, title, description, file_path, file_name, cover_image, version, filter, source, is_featured, is_active, published_at, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'generated', ?, 1, datetime('now', ?), ?)`,
    );
    S.SEED_CATALOGS.forEach((c) =>
      insertCatalog.run(
        c.slug,
        c.title,
        c.description,
        `catalogs/${c.slug}.pdf`,
        `${c.slug}.pdf`,
        c.cover,
        c.version,
        c.filter,
        c.featured ? 1 : 0,
        `-${c.sort} hours`,
        c.sort,
      ),
    );

    // Blog, FAQs, policies, showcase ------------------------------------
    const insertPost = db.prepare(
      `INSERT INTO blog_posts (slug, title, excerpt, content, cover_image, category, author, read_time, is_published, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now', ?))`,
    );
    S.SEED_BLOG.forEach((post, i) =>
      insertPost.run(post.slug, post.title, post.excerpt, post.content, post.cover_image, post.category, post.author, post.read_time, `-${i * 4} days`),
    );

    const insertFaq = db.prepare('INSERT INTO faqs (question, answer, category, sort_order, is_active) VALUES (?, ?, ?, ?, 1)');
    S.SEED_FAQS.forEach((faq, i) => insertFaq.run(faq.question, faq.answer, faq.category, i + 1));

    const insertPolicy = db.prepare('INSERT INTO policies (slug, title, content, sort_order, is_active) VALUES (?, ?, ?, ?, 1)');
    S.SEED_POLICIES.forEach((policy, i) => insertPolicy.run(policy.slug, policy.title, policy.content, i + 1));

    const insertShowcase = db.prepare(
      `INSERT INTO showcase_items (type, name, role_title, location, description, image, link, stats, event_date, is_active, is_featured, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    );
    S.SEED_SHOWCASE.forEach((item, i) =>
      insertShowcase.run(
        item.type,
        item.name,
        item.role_title,
        item.location,
        item.description,
        item.image,
        item.link,
        JSON.stringify(item.stats),
        item.event_date,
        item.featured ? 1 : 0,
        i + 1,
      ),
    );

    // Reviews ------------------------------------------------------------
    const insertReview = db.prepare(
      `INSERT INTO reviews (product_id, customer_name, rating, title, body, is_approved, is_featured, created_at)
       VALUES (?, ?, ?, ?, ?, 1, ?, datetime('now', ?))`,
    );
    const ratings = new Map<number, number[]>();
    S.SEED_REVIEWS.forEach((r, i) => {
      const productId = productIds.get(r.product);
      if (!productId) return;
      insertReview.run(productId, r.customer_name, r.rating, r.title, r.body, r.featured ? 1 : 0, `-${i * 3 + 2} days`);
      ratings.set(productId, [...(ratings.get(productId) || []), r.rating]);
    });
    const updateRating = db.prepare('UPDATE products SET rating_avg = ?, rating_count = ? WHERE id = ?');
    for (const [productId, values] of ratings) {
      const avg = values.reduce((a, b) => a + b, 0) / values.length;
      updateRating.run(Math.round(avg * 10) / 10, values.length, productId);
    }

    // Demo customers & orders -------------------------------------------
    const demoCustomers = [
      { name: 'Hamza Sheikh', email: 'fighter@example.com', phone: '+92 300 1112233', city: 'Lahore', address: '12 Gulberg III' },
      { name: 'Ayesha Noor', email: 'ayesha@example.com', phone: '+92 321 4445566', city: 'Islamabad', address: 'F-10 Markaz' },
      { name: 'Daniyal Malik', email: 'daniyal@example.com', phone: '+92 333 7778899', city: 'Sialkot', address: 'Model Town' },
      { name: 'Iron Corner Boxing Club', email: 'procurement@ironcorner.example', phone: '+92 42 5550101', city: 'Lahore', address: 'MM Alam Road' },
    ];
    const insertCustomer = db.prepare(
      `INSERT INTO customers (name, email, phone, address, city, country, password_hash, is_active)
       VALUES (?, ?, ?, ?, ?, 'Pakistan', ?, 1)`,
    );
    const customerIds: number[] = [];
    for (const c of demoCustomers) {
      const hash = c.email === 'fighter@example.com' ? hashPassword(process.env.DEMO_CUSTOMER_PASSWORD || 'GaabaFighter!2026') : '';
      const info = insertCustomer.run(c.name, c.email, c.phone, c.address, c.city, hash);
      customerIds.push(Number(info.lastInsertRowid));
    }

    const demoOrders: {
      customer: number;
      items: [string, number][];
      status: string;
      daysAgo: number;
      payment: string;
    }[] = [
      { customer: 0, items: [['training-gloves', 1], ['cotton-hand-wraps', 2]], status: 'delivered', daysAgo: 12, payment: 'cod' },
      { customer: 3, items: [['heavy-bag-150', 4], ['gym-timer', 1]], status: 'delivered', daysAgo: 9, payment: 'bank' },
      { customer: 1, items: [['pro-fight-gloves', 1], ['competition-hand-wraps', 1]], status: 'shipped', daysAgo: 5, payment: 'card' },
      { customer: 2, items: [['fight-shorts', 1], ['fight-tee', 2]], status: 'confirmed', daysAgo: 3, payment: 'cod' },
      { customer: 0, items: [['speed-jump-rope', 1], ['pro-mouth-guard', 1]], status: 'pending', daysAgo: 1, payment: 'cod' },
      { customer: 1, items: [['high-top-boxing-shoes', 1]], status: 'pending', daysAgo: 0, payment: 'card' },
    ];
    const productBySlug = new Map(S.SEED_PRODUCTS.map((p) => [p.slug, p]));
    const insertOrder = db.prepare(
      `INSERT INTO orders (
        order_number, access_token, customer_id, customer_name, customer_email, customer_phone, shipping_address,
        shipping_method, shipping_cost, subtotal, discount_amount, total, payment_method, payment_status, status,
        tracking_number, carrier, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'standard', ?, ?, 0, ?, ?, ?, ?, ?, ?, datetime('now', ?), datetime('now', ?))`,
    );
    const insertItem = db.prepare(
      `INSERT INTO order_items (order_id, product_id, name, sku, variant, image, quantity, unit_price, line_total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertHistory = db.prepare(
      "INSERT INTO order_status_history (order_id, status, note, changed_by, created_at) VALUES (?, ?, ?, 'System', datetime('now', ?))",
    );
    demoOrders.forEach((order, i) => {
      const customer = demoCustomers[order.customer];
      const lines = order.items.map(([slug, qty]) => {
        const p = productBySlug.get(slug)!;
        return { p, qty, unit: p.sale ?? p.price, slug };
      });
      const subtotal = lines.reduce((sum, l) => sum + l.unit * l.qty, 0);
      const shipping = subtotal >= 150 ? 0 : 9;
      const total = subtotal + shipping;
      const orderNumber = `GB-${String(26)}${String(11).padStart(2, '0')}-DEM${i + 1}`;
      const paymentStatus = order.payment === 'card' ? 'paid' : order.payment === 'bank' ? 'awaiting_transfer' : 'unpaid';
      const tracking = order.status === 'shipped' || order.status === 'delivered' ? `TRK${100000 + i * 7919}` : '';
      const info = insertOrder.run(
        orderNumber,
        `demo${i + 1}${orderNumber.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
        customerIds[order.customer],
        customer.name,
        customer.email,
        customer.phone,
        JSON.stringify({ address: customer.address, city: customer.city, state: '', postal_code: '54000', country: 'Pakistan' }),
        shipping,
        subtotal,
        total,
        order.payment,
        paymentStatus,
        order.status,
        tracking,
        tracking ? 'TCS' : '',
        `-${order.daysAgo} days`,
        `-${order.daysAgo} days`,
      );
      const orderId = Number(info.lastInsertRowid);
      for (const line of lines) {
        insertItem.run(
          orderId,
          productIds.get(line.slug) ?? null,
          line.p.name,
          line.p.sku,
          line.p.sizes[0] ? `${line.p.sizes[0]} / ${line.p.colors[0]?.name || ''}` : line.p.colors[0]?.name || '',
          productImages(line.p.image)[0],
          line.qty,
          line.unit,
          line.unit * line.qty,
        );
      }
      insertHistory.run(orderId, order.status, 'Demo order', `-${order.daysAgo} days`);
    });

    // Notifications ------------------------------------------------------
    db.prepare('INSERT INTO notifications (type, title, message, link) VALUES (?, ?, ?, ?)').run(
      'info',
      'Welcome to Gaaba Sport',
      'Your store is ready. Change the owner password, then review products, catalogs and settings.',
      '/admin/settings',
    );
  });

  tx();
}

export function ensureSeeded(db: Database.Database) {
  if (isSeeded(db)) {
    if (!fs.existsSync(path.join(uploadDir(), 'seed'))) syncSeedAssets();
    return;
  }
  seedDatabase(db);
}
