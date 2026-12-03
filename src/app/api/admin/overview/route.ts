import { requireAdmin } from '@/lib/auth';
import { getDashboard } from '@/lib/data/admin';
import { handle, json } from '@/lib/http';

export async function GET() {
  return handle(async () => {
    await requireAdmin('dashboard', 'read');
    return json(getDashboard());
  });
}
