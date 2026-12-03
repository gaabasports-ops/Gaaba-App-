import type { Metadata } from 'next';
import Link from 'next/link';
import { ResetPasswordClient } from '@/components/account/ResetPasswordClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Reset Password' };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const token = typeof sp.token === 'string' ? sp.token : '';

  if (!token) {
    return (
      <div className="shell py-20 text-center">
        <h1 className="display-lg text-bone">Reset link missing</h1>
        <p className="mt-3 text-bone-400">Request a new password reset link to continue.</p>
        <Link href="/account" className="btn-primary btn-md mt-8">
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <div className="shell py-16 lg:py-24">
      <ResetPasswordClient token={token} />
    </div>
  );
}
