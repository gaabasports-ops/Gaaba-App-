import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { RichText } from '@/components/ui/RichText';
import { getBlogPost, listBlogPosts } from '@/lib/data/content';
import { formatDate, mediaUrl } from '@/lib/format';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: 'Article not found' };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const related = listBlogPosts({ category: post.category }).filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <div className="bg-ink">
      <header className="border-b border-ink-600 bg-ink-800">
        <div className="shell grid gap-8 py-12 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <Link href="/blog" className="inline-flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-bone-400 hover:text-blood">
              <ArrowLeft className="h-4 w-4" />
              All articles
            </Link>
            <p className="eyebrow mt-6">
              {post.category} · {post.read_time}
            </p>
            <h1 className="display-lg mt-3 text-bone">{post.title}</h1>
            <p className="mt-4 text-lg text-bone-300">{post.excerpt}</p>
            <p className="mt-6 text-sm text-bone-400">
              By {post.author} · {formatDate(post.published_at)}
            </p>
          </div>
          <div className="lg:col-span-5">
            <img src={mediaUrl(post.cover_image)} alt={post.title} className="aspect-[4/3] w-full object-cover" />
          </div>
        </div>
      </header>

      <article className="shell py-12 lg:py-16">
        <div className="mx-auto max-w-3xl bg-bone p-6 text-ink sm:p-10 lg:p-12">
          <RichText content={post.content} tone="light" />
        </div>
      </article>

      <section className="border-t border-ink-600 bg-ink-800 py-14">
        <div className="shell flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="eyebrow">Gear up</p>
            <h2 className="display-md mt-2 text-bone">Put the work into practice</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/shop" className="btn-primary btn-md">
              Shop The Collection
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/build-your-kit" className="btn-outline btn-md">
              Build Your Kit
            </Link>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-ink py-14">
          <div className="shell">
            <h2 className="display-md text-bone">More in {post.category}</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              {related.map((item) => (
                <Link key={item.id} href={`/blog/${item.slug}`} className="group block border border-ink-600 bg-ink-800">
                  <img src={mediaUrl(item.cover_image)} alt="" className="aspect-[16/10] w-full object-cover" loading="lazy" />
                  <div className="p-5">
                    <p className="font-display text-xs font-bold uppercase tracking-eyebrow text-blood">{item.read_time}</p>
                    <h3 className="mt-2 font-display text-xl font-bold uppercase leading-tight text-bone group-hover:text-blood">{item.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
