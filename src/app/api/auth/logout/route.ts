import { NextRequest } from 'next/server';
import { clearSessionCookie } from '@/lib/auth';
import { assertSameOrigin, handle, json } from '@/lib/http';

export async function POST(req: NextRequest) {
  return handle(async () => {
    assertSameOrigin(req);
    await clearSessionCookie();
    return json({ ok: true });
  });
}
