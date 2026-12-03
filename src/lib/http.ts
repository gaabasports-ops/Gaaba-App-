import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export class HttpError extends Error {
  status: number;
  details?: unknown;
  constructor(message: string, status = 400, details?: unknown) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

export function apiError(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

/** Wraps a route handler with consistent JSON error handling. */
export async function handle(fn: () => Promise<Response> | Response): Promise<Response> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof HttpError) return apiError(err.message, err.status, err.details);
    if (err instanceof ZodError) {
      const flat = err.flatten();
      const first = flat.formErrors[0] || Object.values(flat.fieldErrors)[0]?.[0] || 'Validation failed';
      return apiError(first, 422, flat.fieldErrors);
    }
    console.error('[api]', err);
    return apiError('Something went wrong on our side. Please try again.', 500);
  }
}

/** Blocks cross-site state-changing requests (defence in depth next to SameSite cookies). */
export function assertSameOrigin(req: Request) {
  const origin = req.headers.get('origin');
  if (!origin) return;
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (!host) return;
  let originHost = '';
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new HttpError('Invalid request origin', 403);
  }
  if (originHost !== host) throw new HttpError('Cross-origin request blocked', 403);
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

/** Public origin of the site as seen by the visitor (proxy aware). */
export function siteOrigin(req: Request): string {
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  const proto = req.headers.get('x-forwarded-proto') || (host?.startsWith('localhost') || host?.startsWith('127.0.0.1') ? 'http' : 'https');
  if (host) return `${proto}://${host}`;
  return process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
}
