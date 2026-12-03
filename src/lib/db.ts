import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { SCHEMA } from './schema';
import { ensureSeeded } from './seed';

export function storageDir(): string {
  const dir = process.env.STORAGE_DIR || 'storage';
  return path.isAbsolute(dir) ? dir : path.join(process.cwd(), dir);
}

export function uploadDir(): string {
  return path.join(storageDir(), 'uploads');
}

export function dbPath(): string {
  return path.join(storageDir(), 'gaaba.db');
}

/** Seed assets that ship with the repository (copied into the upload directory on first boot). */
export function seedAssetDir(): string {
  return path.join(process.cwd(), 'public', 'seed');
}

declare global {
  var __gaabaDb: Database.Database | undefined;
}

export function getDb(): Database.Database {
  if (global.__gaabaDb && global.__gaabaDb.open) return global.__gaabaDb;

  const dir = storageDir();
  fs.mkdirSync(path.join(dir, 'uploads'), { recursive: true });

  const db = new Database(path.join(dir, 'gaaba.db'));
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 8000');
  db.exec(SCHEMA);
  global.__gaabaDb = db;

  if (process.env.AUTO_SEED !== '0') {
    ensureSeeded(db);
    // Generated PDF catalogs are (re)built in the background if they are missing.
    void import('./data/catalogs')
      .then((m) => m.ensureAllCatalogFiles())
      .catch((err) => console.error('[catalog] background generation failed', err));
  }
  return db;
}

export function closeDb() {
  if (global.__gaabaDb?.open) global.__gaabaDb.close();
  global.__gaabaDb = undefined;
}
