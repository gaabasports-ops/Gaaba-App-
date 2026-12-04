import { HttpError } from '../http';

/**
 * Turns a SQLite constraint failure into a message an admin can act on.
 * Returns null for errors that are not constraint failures.
 */
export function dbConstraintError(err: unknown): HttpError | null {
  const code = (err as { code?: string }).code || '';
  if (!code.startsWith('SQLITE_CONSTRAINT')) return null;
  if (code === 'SQLITE_CONSTRAINT_UNIQUE' || code === 'SQLITE_CONSTRAINT_PRIMARYKEY') {
    return new HttpError('A record with one of these values already exists (slug, email, SKU or code must be unique).', 409);
  }
  if (code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
    return new HttpError('One of the selected options no longer exists. Refresh the page and try again.', 400);
  }
  if (code === 'SQLITE_CONSTRAINT_NOTNULL') {
    return new HttpError('A required value is missing. Fill in every field marked with * and try again.', 400);
  }
  return new HttpError('This value is not allowed by the database rules. Check the form and try again.', 400);
}
