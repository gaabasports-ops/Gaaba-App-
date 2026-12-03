import './env';
/** Rebuilds every generated PDF catalog from the current products. */
import { closeDb, getDb } from '../src/lib/db';
import { listCatalogs, regenerateCatalog } from '../src/lib/data/catalogs';

async function main() {
  getDb();
  for (const catalog of listCatalogs({ activeOnly: false })) {
    if (catalog.source !== 'generated') {
      console.log(`- ${catalog.title}: uploaded PDF, skipped`);
      continue;
    }
    const updated = await regenerateCatalog(catalog.id);
    console.log(`✓ ${updated.title}: ${updated.page_count} pages, ${(updated.file_size / 1024).toFixed(0)} KB`);
  }
  closeDb();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
