import crypto from 'node:crypto';

const KEYLEN = 64;

/** Password hashing with scrypt + per-password salt. Synchronous to keep seeding simple. */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, KEYLEN);
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [algo, salt, hash] = (stored || '').split('$');
  if (algo !== 'scrypt' || !salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, KEYLEN);
  const expected = Buffer.from(hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function generateResetToken(): { token: string; hash: string; expires: string } {
  const token = crypto.randomBytes(32).toString('hex');
  const hash = hashResetToken(token);
  const expires = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  return { token, hash, expires };
}

export function hashResetToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}
