/**
 * First-run setup: creates the SQLite database, seeds placeholder content and
 * builds the PDF catalogs. Safe to run repeatedly.
 */
import './env';
import { getDb, storageDir } from '../src/lib/db';
import { ensureAllCatalogFiles } from '../src/lib/data/catalogs';
import { getSettings } from '../src/lib/settings';

async function main() {
  const db = getDb();
  const settings = getSettings();
  await ensureAllCatalogFiles();

  const counts = {
    products: (db.prepare('SELECT COUNT(*) AS c FROM products').get() as { c: number }).c,
    categories: (db.prepare('SELECT COUNT(*) AS c FROM categories').get() as { c: number }).c,
    catalogs: (db.prepare('SELECT COUNT(*) AS c FROM catalogs').get() as { c: number }).c,
    orders: (db.prepare('SELECT COUNT(*) AS c FROM orders').get() as { c: number }).c,
  };

  console.log(`\n${settings.brand.name} is ready.`);
  console.log(`Storage: ${storageDir()}`);
  console.log(`Seeded: ${counts.products} products, ${counts.categories} categories, ${counts.catalogs} catalogs, ${counts.orders} demo orders.`);
  console.log('\nAdmin login:');
  console.log(`  Email:    ${process.env.ADMIN_EMAIL || 'admin@gaabasport.com'}`);
  console.log(`  Password: ${process.env.ADMIN_PASSWORD || 'GaabaAdmin!2026'}`);
  console.log('\nChange the password immediately from Admin → Settings → Admin users.\n');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
