import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { RichText } from '@/components/ui/RichText';
import { getPolicy } from '@/lib/data/content';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const policy = getPolicy(slug);
  return policy ? { title: policy.title } : { title: 'Policy not found' };
}

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const policy = getPolicy(slug);
  if (!policy) notFound();

  return (
    <div className="shell py-12 lg:py-20">
      <Link href="/policies" className="inline-flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-bone-400 hover:text-blood">
        <ArrowLeft className="h-4 w-4" />
        All policies
      </Link>
      <h1 className="display-lg mt-6 text-bone">{policy.title}</h1>
      <div className="mt-8 max-w-3xl border border-ink-600 bg-ink-800 p-6 sm:p-10">
        <RichText content={policy.content} />
      </div>
    </div>
  );
}
