import type { Metadata } from 'next';
import Link from 'next/link';
import { listPolicies } from '@/lib/data/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Policies' };

export default function PoliciesIndexPage() {
  const policies = listPolicies();
  return (
    <div className="shell py-12 lg:py-20">
      <p className="eyebrow">Legal</p>
      <h1 className="display-lg mt-2 text-bone">Policies</h1>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {policies.map((policy) => (
          <li key={policy.id}>
            <Link href={`/policies/${policy.slug}`} className="block border border-ink-600 bg-ink-800 p-5 hover:border-blood">
              <p className="font-display text-2xl font-bold uppercase text-bone">{policy.title}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
