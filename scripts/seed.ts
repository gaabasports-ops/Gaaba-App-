/**
 * Re-seeds the database with placeholder content.
 *   npm run seed            -> reset everything (products, orders, settings, admin users)
 *   npm run seed -- --keep-admin
 */
import './env';
import { closeDb, getDb, storageDir } from '../src/lib/db';
import { ensureAllCatalogFiles } from '../src/lib/data/catalogs';
import { seedDatabase } from '../src/lib/seed';

async function main() {
  const reset = process.argv.includes('--reset') || process.argv.length <= 2;
  const db = getDb();
  seedDatabase(db, { reset });
  await ensureAllCatalogFiles();
  console.log(`Seed complete (${reset ? 'full reset' : 'merge'}) in ${storageDir()}`);
  closeDb();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
