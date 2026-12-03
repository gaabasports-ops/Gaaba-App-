'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useToast } from '@/components/Providers';

export function ResetPasswordClient({ token }: { token: string }) {
  const router = useRouter();
  const { push } = useToast();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      push('Passwords do not match.', 'error');
      return;
    }
    setLoading(true);
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      push(data.error || 'Could not reset your password.', 'error');
      return;
    }
    push(data.message || 'Password updated. Please sign in.');
    router.push('/account');
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-md border border-ink-600 bg-ink-800 p-6 sm:p-8">
      <h1 className="display-md text-bone">Choose a new password</h1>
      <p className="mt-2 text-sm text-bone-400">At least 8 characters.</p>
      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="r-password" className="label">
            New password
          </label>
          <input id="r-password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="input" autoComplete="new-password" />
        </div>
        <div>
          <label htmlFor="r-confirm" className="label">
            Confirm password
          </label>
          <input id="r-confirm" type="password" required minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} className="input" autoComplete="new-password" />
        </div>
        <button type="submit" disabled={loading} className="btn-primary btn-md w-full">
          {loading ? 'Updating…' : 'Update Password'}
        </button>
      </div>
      <p className="mt-5 text-center text-sm text-bone-400">
        <Link href="/account" className="hover:text-blood">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
