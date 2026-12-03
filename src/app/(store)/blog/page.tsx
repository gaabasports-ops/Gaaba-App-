import type { Metadata } from 'next';
import Link from 'next/link';
import { listBlogCategories, listBlogPosts } from '@/lib/data/content';
import { cn, formatDate, mediaUrl } from '@/lib/format';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Training — Workouts, Guides & Glove Care',
  description: 'Boxing workouts, beginner guides, glove care, athlete stories and product advice from Gaaba Sport.',
};

export default async function BlogPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const category = typeof sp.category === 'string' ? sp.category : undefined;
  const settings = getSettings();
  const posts = listBlogPosts({ category });
  const categories = listBlogCategories();

  return (
    <div className="bg-ink">
      <header className="border-b border-ink-600 bg-ink-800 py-12 lg:py-20">
        <div className="shell">
          <p className="eyebrow">Training</p>
          <h1 className="display-lg mt-2 text-bone">{settings.home.blog_title}</h1>
          <p className="mt-3 max-w-2xl text-bone-400">{settings.home.blog_subtitle}</p>
          <nav aria-label="Article categories" className="no-scrollbar mt-8 flex gap-2 overflow-x-auto">
            <Link
              href="/blog"
              className={cn(
                'shrink-0 border px-4 py-2 font-display text-sm font-bold uppercase tracking-wider',
                !category ? 'border-blood bg-blood text-white' : 'border-ink-500 text-bone-200 hover:border-bone',
              )}
            >
              All
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/blog?category=${encodeURIComponent(cat)}`}
                className={cn(
                  'shrink-0 border px-4 py-2 font-display text-sm font-bold uppercase tracking-wider',
                  category === cat ? 'border-blood bg-blood text-white' : 'border-ink-500 text-bone-200 hover:border-bone',
                )}
              >
                {cat}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <section className="shell py-12 lg:py-16">
        {posts.length === 0 ? (
          <p className="py-16 text-center text-bone-400">No articles in this category yet.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article key={post.id} className="group flex flex-col bg-bone text-ink">
                <Link href={`/blog/${post.slug}`} className="block overflow-hidden bg-bone-200">
                  <img
                    src={mediaUrl(post.cover_image)}
                    alt={post.title}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </Link>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="font-display text-xs font-bold uppercase tracking-eyebrow text-blood">
                      {post.category} · {post.read_time}
                    </p>
                    <h2 className="mt-2 font-display text-2xl font-extrabold uppercase leading-tight">
                      <Link href={`/blog/${post.slug}`} className="hover:text-blood">
                        {post.title}
                      </Link>
                    </h2>
                    <p className="mt-3 line-clamp-3 text-sm text-ink-300">{post.excerpt}</p>
                  </div>
                  <p className="mt-5 border-t border-bone-300 pt-3 text-xs text-ink-300">
                    {post.author} · {formatDate(post.published_at)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
