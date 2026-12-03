import { uploadDir } from '@/lib/db';
import { safeJoin, serveFile } from '@/lib/serve';

export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await params;
  const rel = (segments || []).join('/');
  const abs = safeJoin(uploadDir(), rel);
  if (!abs) return new Response('Not found', { status: 404 });
  return serveFile(req, abs);
}
