import { listCategories, searchProducts } from '@/lib/data/products';
import { handle, json } from '@/lib/http';

export async function GET(req: Request) {
  return handle(async () => {
    const q = (new URL(req.url).searchParams.get('q') || '').trim();
    if (q.length < 2) return json({ products: [], categories: [] });
    const products = searchProducts(q, 8).map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      subtitle: p.subtitle,
      price: p.sale_price ?? p.price,
      image: p.images[0] || '',
      category: p.category_name || '',
    }));
    const needle = q.toLowerCase();
    const categories = listCategories()
      .filter((c) => c.name.toLowerCase().includes(needle))
      .slice(0, 4)
      .map((c) => ({ slug: c.slug, name: c.name }));
    return json({ products, categories });
  });
}
