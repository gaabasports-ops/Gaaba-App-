import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { getDb, storageDir } from './db';
import { HttpError } from './http';
import { hashPassword, verifyPassword } from './password';
import { can } from './permissions';
import type { AdminUser, Customer } from './types';

export { hashPassword, verifyPassword };
export const SESSION_COOKIE = 'gaaba_session';

export interface SessionData {
  id: number;
  kind: 'admin' | 'customer';
  role: string;
  ver: number;
  name: string;
  email: string;
}

let cachedSecret: Uint8Array | null = null;

function getSecret(): Uint8Array {
  if (cachedSecret) return cachedSecret;
  const env = process.env.AUTH_SECRET;
  if (env && env.length >= 32) {
    cachedSecret = new TextEncoder().encode(env);
    return cachedSecret;
  }
  // Fall back to a generated secret persisted next to the database so that
  // sessions survive restarts without requiring manual configuration.
  const file = path.join(storageDir(), '.auth-secret');
  let value = '';
  try {
    value = fs.readFileSync(file, 'utf8').trim();
  } catch {
    value = '';
  }
  if (!value) {
    value = crypto.randomBytes(48).toString('hex');
    fs.mkdirSync(storageDir(), { recursive: true });
    fs.writeFileSync(file, value, { mode: 0o600 });
    if (process.env.NODE_ENV === 'production') {
      console.warn('[auth] AUTH_SECRET is not set. Generated a local secret — set AUTH_SECRET for multi-instance deployments.');
    }
  }
  cachedSecret = new TextEncoder().encode(value);
  return cachedSecret;
}

export async function signSession(data: SessionData, expiresIn: string | number = '7d'): Promise<string> {
  return new SignJWT({ ...data })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(`${data.kind}:${data.id}`)
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getSecret());
}

export async function verifySession(token: string): Promise<SessionData | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ['HS256'] });
    if (!payload.id || !payload.kind) return null;
    return {
      id: Number(payload.id),
      kind: payload.kind as 'admin' | 'customer',
      role: String(payload.role || ''),
      ver: Number(payload.ver || 1),
      name: String(payload.name || ''),
      email: String(payload.email || ''),
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string, maxAgeSeconds: number) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: maxAgeSeconds,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionData | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

/** Returns the signed-in admin, re-checked against the database on every request. */
export async function getAdminUser(): Promise<AdminUser | null> {
  const session = await getSession();
  if (!session || session.kind !== 'admin') return null;
  const row = getDb()
    .prepare('SELECT id, name, email, role, is_active, session_version, last_login_at, created_at FROM admin_users WHERE id = ?')
    .get(session.id) as (AdminUser & { session_version: number }) | undefined;
  if (!row || !row.is_active || row.session_version !== session.ver) return null;
  return row;
}

export async function getCustomer(): Promise<Customer | null> {
  const session = await getSession();
  if (!session || session.kind !== 'customer') return null;
  const row = getDb()
    .prepare(
      `SELECT id, name, email, phone, address, city, state, postal_code, country, notes, is_active, session_version, last_login_at, created_at
       FROM customers WHERE id = ?`,
    )
    .get(session.id) as (Customer & { session_version: number }) | undefined;
  if (!row || !row.is_active || row.session_version !== session.ver) return null;
  return row;
}

export async function requireAdmin(resource = 'dashboard', action: 'read' | 'write' | 'delete' = 'read'): Promise<AdminUser> {
  const admin = await getAdminUser();
  if (!admin) throw new HttpError('Authentication required', 401);
  if (!can(admin.role, resource, action)) throw new HttpError('You do not have permission to perform this action', 403);
  return admin;
}

export async function requireCustomer(): Promise<Customer> {
  const customer = await getCustomer();
  if (!customer) throw new HttpError('Please sign in to continue', 401);
  return customer;
}
