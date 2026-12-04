#!/usr/bin/env node
/**
 * End-to-end HTTP smoke test for a running Gaaba Sport server.
 *
 *   npm run build && npm start        (in one terminal)
 *   npm run smoke                     (in another)
 *
 * Environment:
 *   BASE_URL        default http://127.0.0.1:3000
 *   ADMIN_EMAIL     default admin@gaabasport.com
 *   ADMIN_PASSWORD  default GaabaAdmin!2026
 *
 * It creates a few records (order, product, admin user, subscriber, message,
 * review) and removes what it can again. Re-run `npm run seed` afterwards if
 * you want a pristine demo database.
 */
import fs from 'node:fs';

const BASE = (process.env.BASE_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@gaabasport.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'GaabaAdmin!2026';

let passed = 0;
let failed = 0;
const failures = [];

function ok(condition, label, detail = '') {
  if (condition) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    failures.push(label);
    console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

function section(name) {
  console.log(`\n${name}`);
}

class Client {
  constructor(ip) {
    this.ip = ip;
    this.cookie = '';
  }

  async request(path, { method = 'GET', body, headers = {}, raw = false, redirect = 'manual' } = {}) {
    const init = { method, redirect, headers: { 'X-Forwarded-For': this.ip, ...headers } };
    if (this.cookie) init.headers.Cookie = this.cookie;
    if (body !== undefined) {
      if (body instanceof FormData) init.body = body;
      else {
        init.headers['Content-Type'] = 'application/json';
        init.body = JSON.stringify(body);
      }
    }
    const res = await fetch(`${BASE}${path}`, init);
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) this.cookie = setCookie.split(';')[0];
    if (raw) return res;
    const text = await res.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
    return { status: res.status, headers: res.headers, data, text };
  }

  get(path, options) {
    return this.request(path, options);
  }
  post(path, body, options = {}) {
    return this.request(path, { method: 'POST', body, ...options });
  }
  patch(path, body, options = {}) {
    return this.request(path, { method: 'PATCH', body, ...options });
  }
  put(path, body, options = {}) {
    return this.request(path, { method: 'PUT', body, ...options });
  }
  delete(path, options = {}) {
    return this.request(path, { method: 'DELETE', ...options });
  }
}

const anon = new Client('10.0.0.1');
const shopper = new Client('10.0.0.2');
const admin = new Client('10.0.0.3');
const support = new Client('10.0.0.4');

async function page(path, mustInclude = []) {
  const res = await anon.get(path);
  ok(res.status === 200, `GET ${path}`, `status ${res.status}`);
  for (const needle of mustInclude) {
    ok(res.text.includes(needle), `  "${needle}" present on ${path}`);
  }
  return res;
}

async function main() {
  console.log(`Gaaba Sport smoke test against ${BASE}`);

  // ---------------------------------------------------------------- Storefront
  section('Storefront pages');
  const home = await page('/', ['Train Hard', 'Fight Strong', 'Gaaba']);
  ok(home.text.includes('/api/catalogs/') || home.text.includes('/catalogs'), 'Homepage links to catalogs');
  ok(home.text.includes('wa.me/'), 'Floating WhatsApp button present');
  await page('/shop', ['Shop', 'Boxing Gloves']);
  await page('/shop?category=boxing-gloves&sort=price-asc');
  await page('/shop?q=gloves&sale=1');
  await page('/cart');
  await page('/checkout');
  await page('/about', ['Our story', 'Mission']);
  await page('/contact', ['WhatsApp', 'Send a message']);
  await page('/blog');
  await page('/showcase');
  await page('/build-your-kit', ['Build Your Kit']);
  await page('/catalogs', ['Preview', 'Download']);
  await page('/wishlist');
  await page('/account');
  await page('/track-order');
  await page('/policies');
  await page('/reset-password');
  const notFound = await anon.get('/this-page-does-not-exist');
  ok(notFound.status === 404, 'Unknown URL returns 404', `status ${notFound.status}`);

  section('Catalog data');
  const search = await anon.get('/api/search?q=gloves');
  ok(search.status === 200 && search.data?.products?.length > 0, 'Search returns gloves');
  const first = search.data?.products?.[0];
  if (!first) throw new Error('No seeded products found — run `npm run seed` first.');

  const productPage = await page(`/product/${first.slug}`, [first.name]);
  ok(/add to (bag|cart)/i.test(productPage.text), 'Product page has add-to-cart');
  const byIds = await anon.get(`/api/products?ids=${first.id}`);
  ok(byIds.status === 200 && byIds.data?.products?.[0]?.slug === first.slug, 'GET /api/products?ids=');

  const media = await anon.get(`/api/media/${first.image}`, { raw: true });
  ok(media.status === 200 && (media.headers.get('content-type') || '').startsWith('image/'), 'Product image is served', `status ${media.status}`);
  const traversal = await anon.get('/api/media/..%2f..%2fpackage.json', { raw: true });
  ok(traversal.status === 400 || traversal.status === 403 || traversal.status === 404, 'Path traversal on /api/media is blocked', `status ${traversal.status}`);

  const blogList = await anon.get('/blog');
  const blogSlug = (blogList.text.match(/\/blog\/([a-z0-9-]+)"/) || [])[1];
  if (blogSlug) await page(`/blog/${blogSlug}`);
  const policyList = await anon.get('/policies');
  const policySlug = (policyList.text.match(/\/policies\/([a-z0-9-]+)"/) || [])[1];
  if (policySlug) await page(`/policies/${policySlug}`);

  // ------------------------------------------------------------------- Catalogs
  section('PDF catalogs');
  const catalogPage = await anon.get('/catalogs');
  const catalogId = Number((catalogPage.text.match(/\/api\/catalogs\/(\d+)\/download/) || [])[1]);
  ok(Number.isInteger(catalogId) && catalogId > 0, 'Catalog download link found');
  const inline = await anon.get(`/api/catalogs/${catalogId}/download`, { raw: true });
  const pdfBytes = Buffer.from(await inline.arrayBuffer());
  ok(inline.status === 200 && pdfBytes.subarray(0, 5).toString() === '%PDF-', 'Catalog streams as a PDF');
  ok((inline.headers.get('content-type') || '').includes('pdf'), 'Catalog content-type is application/pdf');
  const attachment = await anon.get(`/api/catalogs/${catalogId}/download?download=1`, { raw: true });
  ok((attachment.headers.get('content-disposition') || '').includes('attachment'), 'Download mode sets Content-Disposition');
  await attachment.arrayBuffer();

  // ------------------------------------------------------------- Public actions
  section('Promo codes, newsletter, contact, reviews');
  const promo = await anon.post('/api/promo', { code: 'FIGHT10', subtotal: 100 });
  ok(promo.status === 200 && Number(promo.data?.amount) === 10, 'FIGHT10 gives $10 off $100', JSON.stringify(promo.data));
  const badPromo = await anon.post('/api/promo', { code: 'NOPE', subtotal: 100 });
  ok(badPromo.status >= 400, 'Invalid promo code is rejected');

  const stamp = Date.now();
  const newsletter = await anon.post('/api/newsletter', { email: `smoke+${stamp}@example.com` });
  ok(newsletter.status === 201, 'Newsletter signup');
  const contact = await anon.post('/api/contact', {
    name: 'Smoke Test',
    email: `smoke+${stamp}@example.com`,
    subject: 'Smoke test message',
    message: 'This message was created by the automated smoke test.',
  });
  ok(contact.status === 201, 'Contact form');
  const honeypot = await anon.post('/api/contact', {
    name: 'Bot',
    email: 'bot@example.com',
    subject: 'Spam',
    message: 'Buy cheap things now please.',
    website: 'http://spam.example',
  });
  ok(honeypot.status === 201, 'Honeypot submissions are silently accepted');
  const review = await anon.post('/api/reviews', {
    product_id: first.id,
    customer_name: 'Smoke Tester',
    customer_email: `smoke+${stamp}@example.com`,
    rating: 5,
    title: 'Smoke test review',
    body: 'Automated smoke test review that will be deleted by an administrator.',
  });
  ok(review.status === 201, 'Review submission');

  // ----------------------------------------------------------------- Checkout
  section('Checkout and order tracking');
  const order = await shopper.post('/api/orders', {
    customer: { name: 'Smoke Shopper', email: `shopper+${stamp}@example.com`, phone: '+92 300 0000000' },
    address: { address: '12 Ring Road', city: 'Sialkot', state: 'Punjab', postal_code: '51310', country: 'Pakistan' },
    shippingMethod: 'standard',
    paymentMethod: 'cod',
    items: [{ type: 'product', productId: first.id, variant: '', quantity: 1 }],
    discountCode: 'FIGHT10',
  });
  ok(order.status === 201 && order.data?.orderNumber, 'Order is created', JSON.stringify(order.data).slice(0, 200));
  const orderNumber = order.data?.orderNumber;
  const token = order.data?.accessToken;
  if (orderNumber && token) {
    ok(Number(order.data.order.discount_amount) > 0, 'Discount applied to the order');
    const tracked = await shopper.get(`/api/orders/${orderNumber}?token=${token}`);
    ok(tracked.status === 200 && tracked.data?.order?.order_number === orderNumber, 'Order can be fetched with its access token');
    const denied = await anon.get(`/api/orders/${orderNumber}`);
    ok(denied.status === 401 || denied.status === 403, 'Order is hidden without token/email', `status ${denied.status}`);
    const pageRes = await shopper.get(`/order/${orderNumber}?token=${token}`);
    ok(pageRes.status === 200 && pageRes.text.includes(orderNumber), 'Order confirmation page renders');
    const lookup = await shopper.get(`/order/${orderNumber}?email=${encodeURIComponent(`shopper+${stamp}@example.com`)}`);
    ok(lookup.status === 200, 'Order confirmation works with email lookup');
  }
  const emptyOrder = await shopper.post('/api/orders', {
    customer: { name: 'Smoke Shopper', email: 'x@example.com', phone: '+92 300 0000000' },
    address: { address: '12 Ring Road', city: 'Sialkot', postal_code: '51310', country: 'Pakistan' },
    shippingMethod: 'standard',
    paymentMethod: 'cod',
    items: [],
  });
  ok(emptyOrder.status >= 400, 'Empty cart is rejected at checkout');

  // ----------------------------------------------------------------- Customers
  section('Customer account');
  const customerEmail = `fighter+${stamp}@example.com`;
  const registered = await shopper.post('/api/auth/register', { name: 'Smoke Fighter', email: customerEmail, password: 'SmokeTest!2026' });
  ok(registered.status === 201 || registered.status === 200, 'Customer registration', JSON.stringify(registered.data));
  const profile = await shopper.patch('/api/account/profile', { name: 'Smoke Fighter', phone: '+92 300 1111111', city: 'Sialkot' });
  ok(profile.status === 200, 'Customer profile update');
  const wishlistPut = await shopper.put('/api/account/wishlist', { ids: [first.id] });
  ok(wishlistPut.status === 200, 'Wishlist sync');
  const wishlistGet = await shopper.get('/api/account/wishlist');
  ok(wishlistGet.status === 200 && wishlistGet.data?.ids?.includes(first.id), 'Wishlist read-back');
  const accountPage = await shopper.get('/account');
  ok(accountPage.status === 200 && accountPage.text.includes('Smoke Fighter'), 'Account page shows the signed-in customer');
  const forgot = await anon.post('/api/auth/forgot-password', { email: customerEmail, kind: 'customer' });
  ok(forgot.status === 200, 'Password reset request');

  // --------------------------------------------------------------------- Admin
  section('Admin authentication and RBAC');
  const unauth = await anon.get('/api/admin/overview');
  ok(unauth.status === 401, 'Admin API rejects anonymous access', `status ${unauth.status}`);
  const adminPage = await anon.get('/admin');
  ok(adminPage.status === 307 || adminPage.status === 308, 'Admin dashboard redirects to login when signed out', `status ${adminPage.status}`);

  const login = await admin.post('/api/auth/login', { email: ADMIN_EMAIL, password: ADMIN_PASSWORD, kind: 'admin' });
  ok(login.status === 200 && login.data?.user?.role === 'owner', 'Owner sign-in', JSON.stringify(login.data));
  const wrong = await support.post('/api/auth/login', { email: ADMIN_EMAIL, password: 'wrong-password', kind: 'admin' });
  ok(wrong.status === 401, 'Wrong password is rejected');

  const overview = await admin.get('/api/admin/overview');
  ok(overview.status === 200 && typeof overview.data?.revenue === 'number', 'Dashboard overview');
  const dashboardPage = await admin.get('/admin');
  ok(dashboardPage.status === 200 && dashboardPage.text.includes('Revenue'), 'Dashboard page renders');

  section('Password reset');
  // The reset email is always written to the outbox, so the owner can read the
  // link even without SMTP. (In development the API also returns the link.)
  const outbox = await admin.get(`/api/admin/emails?q=${encodeURIComponent(customerEmail)}`);
  const resetMail = (outbox.data?.items || []).find((m) => /\/reset-password\?token=/.test(String(m.body)));
  ok(Boolean(resetMail), 'Reset email is stored in the outbox');
  const resetToken = resetMail ? (String(resetMail.body).match(/\/reset-password\?token=([A-Za-z0-9_-]+)/) || [])[1] : '';
  if (resetToken) {
    const reset = await anon.post('/api/auth/reset-password', { token: resetToken, password: 'SmokeReset!2026' });
    ok(reset.status === 200, 'Password reset with token');
    const reuse = await anon.post('/api/auth/reset-password', { token: resetToken, password: 'SmokeReset!2026' });
    ok(reuse.status >= 400, 'Reset token cannot be reused');
    const relogin = await shopper.post('/api/auth/login', { email: customerEmail, password: 'SmokeReset!2026', kind: 'customer' });
    ok(relogin.status === 200, 'Customer can sign in with the new password');
  }

  section('Admin catalog management');
  const products = await admin.get('/api/admin/products?pageSize=5');
  ok(products.status === 200 && products.data?.items?.length > 0, 'List products');
  const options = await admin.get('/api/admin/options/categories');
  ok(options.status === 200 && options.data?.options?.length > 0, 'Category options');
  const categoryId = options.data?.options?.[0]?.value;

  const created = await admin.post('/api/admin/products', {
    name: `Smoke Test Gloves ${stamp}`,
    slug: `smoke-test-gloves-${stamp}`,
    sku: `SMOKE-${stamp}`,
    category_id: categoryId,
    price: 99,
    sale_price: 79,
    stock: 12,
    sizes: ['12 oz', '14 oz'],
    colors: [{ name: 'Black', hex: '#0A0A0B' }],
    specs: [{ label: 'Shell', value: 'Leather' }],
    images: [],
    is_active: true,
    is_featured: false,
    is_new: true,
  });
  ok(created.status === 201 && created.data?.item?.id, 'Create product', JSON.stringify(created.data).slice(0, 200));
  const productId = created.data?.item?.id;
  if (productId) {
    const updated = await admin.patch(`/api/admin/products/${productId}`, { price: 109, stock: 2, is_active: false });
    ok(updated.status === 200 && Number(updated.data?.item?.price) === 109, 'Update product');
    const stockAlerts = await admin.get('/api/admin/notifications');
    ok(
      (stockAlerts.data?.items || []).some((n) => n.type === 'stock' && String(n.title).includes('Smoke Test Gloves')),
      'Low-stock notification is raised when an admin lowers stock',
    );
    const duplicate = await admin.post(`/api/admin/products/${productId}/duplicate`);
    ok(duplicate.status === 201, 'Duplicate product');
    if (duplicate.data?.item?.id) {
      const removedCopy = await admin.delete(`/api/admin/products/${duplicate.data.item.id}`);
      ok(removedCopy.status === 200, 'Delete duplicated product');
    }
    const publicCheck = await anon.get(`/api/products?ids=${productId}`);
    ok(publicCheck.status === 200, 'Public product endpoint tolerates hidden products');

    const uncategorised = await admin.patch(`/api/admin/products/${productId}`, { category_id: null });
    ok(
      uncategorised.status === 200 && uncategorised.data?.item?.category_id === null,
      'Clearing a product category stores NULL',
      JSON.stringify(uncategorised.data).slice(0, 200),
    );
    const noCategory = await admin.post('/api/admin/products', {
      name: `Smoke Test Bag ${stamp}`,
      slug: `smoke-test-bag-${stamp}`,
      sku: `SMOKE-BAG-${stamp}`,
      category_id: null,
      price: 49,
      stock: 3,
      images: [],
      is_active: false,
    });
    ok(noCategory.status === 201 && noCategory.data?.item?.category_id === null, 'Create product without a category', JSON.stringify(noCategory.data).slice(0, 200));
    if (noCategory.data?.item?.id) {
      const removedBag = await admin.delete(`/api/admin/products/${noCategory.data.item.id}`);
      ok(removedBag.status === 200, 'Delete uncategorised product');
    }
    const badType = await admin.post('/api/admin/discounts', {
      code: `SMOKE-${stamp}`,
      type: null,
      value: 10,
    });
    ok(badType.status === 422 && /Choose a value/i.test(badType.data?.error || ''), 'Required select rejects an empty value', JSON.stringify(badType.data).slice(0, 200));
    const removed = await admin.delete(`/api/admin/products/${productId}`);
    ok(removed.status === 200, 'Delete product');
  }

  section('Admin uploads');
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64',
  );
  const imageForm = new FormData();
  imageForm.append('file', new Blob([png], { type: 'image/png' }), 'pixel.png');
  imageForm.append('kind', 'image');
  const upload = await admin.post('/api/admin/upload', imageForm);
  ok(upload.status === 201 && upload.data?.path, 'Image upload', JSON.stringify(upload.data));
  if (upload.data?.path) {
    const fetched = await anon.get(upload.data.url, { raw: true });
    ok(fetched.status === 200, 'Uploaded image is publicly served');
    await fetched.arrayBuffer();
  }
  const pdfForm = new FormData();
  pdfForm.append('file', new Blob([pdfBytes], { type: 'application/pdf' }), 'smoke.pdf');
  pdfForm.append('kind', 'pdf');
  const pdfUpload = await admin.post('/api/admin/upload', pdfForm);
  ok(pdfUpload.status === 201, 'PDF upload', JSON.stringify(pdfUpload.data));
  const badForm = new FormData();
  badForm.append('file', new Blob(['not an image'], { type: 'text/plain' }), 'evil.txt');
  badForm.append('kind', 'image');
  const badUpload = await admin.post('/api/admin/upload', badForm);
  ok(badUpload.status === 400, 'Non-image upload is rejected');

  section('Admin settings, catalogs, orders');
  const settings = await admin.get('/api/admin/settings');
  ok(settings.status === 200 && settings.data?.settings?.brand?.name, 'Read settings');
  const currentAnnouncement = settings.data?.settings?.brand?.announcement;
  const saved = await admin.put('/api/admin/settings', { brand: { announcement: `Smoke test ${stamp}` } });
  ok(saved.status === 200 && saved.data?.settings?.brand?.announcement === `Smoke test ${stamp}`, 'Update settings');
  const reverted = await admin.put('/api/admin/settings', { brand: { announcement: currentAnnouncement } });
  ok(reverted.status === 200 && reverted.data?.settings?.brand?.announcement === currentAnnouncement, 'Restore settings');

  const catalogs = await admin.get('/api/admin/catalogs');
  ok(catalogs.status === 200 && catalogs.data?.items?.length >= 5, 'List catalogs');
  const regenerate = await admin.post(`/api/admin/catalogs/${catalogId}/regenerate`);
  ok(regenerate.status === 200 && Number(regenerate.data?.item?.page_count) > 0, 'Regenerate catalog PDF');
  const rebuilt = await anon.get(`/api/catalogs/${catalogId}/download`, { raw: true });
  const rebuiltBytes = Buffer.from(await rebuilt.arrayBuffer());
  ok(rebuilt.status === 200 && rebuiltBytes.subarray(0, 5).toString() === '%PDF-', 'Regenerated catalog downloads');

  const orders = await admin.get('/api/admin/orders?pageSize=5');
  ok(orders.status === 200 && orders.data?.items?.length > 0, 'List orders');
  const smokeOrder = orders.data?.items?.find((o) => o.order_number === orderNumber) || orders.data?.items?.[0];
  if (smokeOrder) {
    const stockBefore = Number(
      (await admin.get(`/api/admin/products?q=${encodeURIComponent(first.name)}`)).data?.items?.find((p) => p.id === first.id)?.stock,
    );
    const detail = await admin.get(`/api/admin/orders/${smokeOrder.id}`);
    ok(detail.status === 200 && detail.data?.order?.id === smokeOrder.id, 'Order detail');
    const statusUpdate = await admin.patch(`/api/admin/orders/${smokeOrder.id}`, {
      status: 'cancelled',
      payment_status: 'refunded',
      tracking_number: 'SMOKE-123',
      carrier: 'Smoke Express',
      notes: 'Created by the automated smoke test.',
    });
    ok(statusUpdate.status === 200 && statusUpdate.data?.order?.status === 'cancelled', 'Update order status');
    ok((statusUpdate.data?.history || []).length > 0, 'Order history recorded');
    const stockAfter = Number(
      (await admin.get(`/api/admin/products?q=${encodeURIComponent(first.name)}`)).data?.items?.find((p) => p.id === first.id)?.stock,
    );
    ok(stockAfter === stockBefore + 1, 'Cancelling an order returns the items to stock', `${stockBefore} -> ${stockAfter}`);
  }

  const notifications = await admin.get('/api/admin/notifications');
  ok(notifications.status === 200 && Array.isArray(notifications.data?.items), 'Notifications');
  const marked = await admin.patch('/api/admin/notifications', { all: true });
  ok(marked.status === 200 && marked.data?.unread === 0, 'Mark notifications read');

  section('Admin users and roles');
  const supportEmail = `support+${stamp}@gaabasport.com`;
  const supportUser = await admin.post('/api/admin/admin_users', {
    name: 'Smoke Support',
    email: supportEmail,
    role: 'support',
    password: 'SupportPass!2026',
    is_active: true,
  });
  ok(supportUser.status === 201, 'Create support admin', JSON.stringify(supportUser.data));
  const supportLogin = await support.post('/api/auth/login', { email: supportEmail, password: 'SupportPass!2026', kind: 'admin' });
  ok(supportLogin.status === 200 && supportLogin.data?.user?.role === 'support', 'Support sign-in');
  const supportOrders = await support.get('/api/admin/orders');
  ok(supportOrders.status === 200, 'Support can read orders');
  const supportProducts = await support.get('/api/admin/products');
  ok(supportProducts.status === 403, 'Support cannot read products', `status ${supportProducts.status}`);
  const supportSettings = await support.get('/api/admin/settings');
  ok(supportSettings.status === 403, 'Support cannot read settings', `status ${supportSettings.status}`);
  const supportUsers = await support.get('/api/admin/admin_users');
  ok(supportUsers.status === 403, 'Support cannot manage admin users', `status ${supportUsers.status}`);
  if (supportUser.data?.item?.id) {
    const removedSupport = await admin.delete(`/api/admin/admin_users/${supportUser.data.item.id}`);
    ok(removedSupport.status === 200, 'Delete support admin');
  }
  const selfDeactivate = await admin.patch(`/api/admin/admin_users/${login.data?.user?.id}`, { is_active: false });
  ok(selfDeactivate.status === 400, 'Owner cannot deactivate their own account');

  section('Sign out');
  const logout = await admin.post('/api/auth/logout');
  ok(logout.status === 200, 'Admin sign-out');
  const afterLogout = await admin.get('/api/admin/overview');
  ok(afterLogout.status === 401, 'Session is invalid after sign-out', `status ${afterLogout.status}`);

  // ------------------------------------------------------------------- Summary
  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed) {
    console.log('Failures:');
    for (const f of failures) console.log(`  - ${f}`);
    process.exit(1);
  }
  console.log('All smoke tests passed.');
}

main().catch((err) => {
  console.error('\nSmoke test crashed:', err);
  process.exit(1);
});
