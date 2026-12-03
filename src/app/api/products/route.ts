import { getProductsByIds } from '@/lib/data/products';
import { handle, json } from '@/lib/http';

export async function GET(req: Request) {
  return handle(async () => {
    const raw = new URL(req.url).searchParams.get('ids') || '';
    const ids = raw
      .split(',')
      .map((v) => Number(v.trim()))
      .filter((v) => Number.isInteger(v) && v > 0)
      .slice(0, 100);
    const products = getProductsByIds(ids).map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      subtitle: p.subtitle,
      price: p.price,
      sale_price: p.sale_price,
      image: p.images[0] || '',
      stock: p.stock,
      category: p.category_name || '',
    }));
    return json({ products });
  });
}
