import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { assertSameOrigin, handle, json } from '@/lib/http';
import { DEFAULT_SETTINGS, flattenSettings, getSettings, updateSettings } from '@/lib/settings';

export async function GET() {
  return handle(async () => {
    await requireAdmin('settings', 'read');
    return json({ settings: getSettings(), defaults: DEFAULT_SETTINGS });
  });
}

export async function PUT(req: NextRequest) {
  return handle(async () => {
    await requireAdmin('settings', 'write');
    assertSameOrigin(req);
    const body = await req.json().catch(() => ({}));
    const flat = flattenSettings(z.record(z.unknown()).parse(body));
    const allowed = flattenSettings(DEFAULT_SETTINGS as unknown as Record<string, unknown>);

    const patch: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(flat)) {
      if (!(key in allowed)) continue;
      const expected = typeof allowed[key];
      if (expected === 'number') {
        const n = Number(value);
        if (!Number.isFinite(n)) continue;
        patch[key] = n;
      } else if (expected === 'boolean') {
        patch[key] = value === true || value === 'true' || value === 1 || value === '1';
      } else {
        patch[key] = String(value ?? '').slice(0, 5000);
      }
    }
    updateSettings(patch);
    return json({ settings: getSettings() });
  });
}
