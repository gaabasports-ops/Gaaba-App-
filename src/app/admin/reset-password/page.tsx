'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useToast } from '@/components/Providers';

function ResetForm() {
  const router = useRouter();
  const token = useSearchParams().get('token') || '';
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
    push('Password updated. You are now signed in.');
    router.push(data.kind === 'admin' ? '/admin' : '/account');
    router.refresh();
  }

  if (!token) {
    return (
      <div className="text-center">
        <h1 className="display-md text-bone">Reset link missing</h1>
        <Link href="/admin/login" className="btn-primary btn-md mt-6">
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="w-full max-w-md border border-ink-600 bg-ink-800 p-6 sm:p-8">
      <h1 className="display-md text-bone">Choose a new password</h1>
      <p className="mt-2 text-sm text-bone-400">At least 8 characters.</p>
      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="ar-password" className="label">
            New password
          </label>
          <input id="ar-password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="input" autoComplete="new-password" />
        </div>
        <div>
          <label htmlFor="ar-confirm" className="label">
            Confirm password
          </label>
          <input id="ar-confirm" type="password" required minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} className="input" autoComplete="new-password" />
        </div>
        <button type="submit" disabled={loading} className="btn-primary btn-md w-full">
          {loading ? 'Updating…' : 'Update Password'}
        </button>
      </div>
    </form>
  );
}

export default function AdminResetPasswordPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-ink px-4 py-12">
      <Suspense fallback={<p className="text-bone-400">Loading…</p>}>
        <ResetForm />
      </Suspense>
    </div>
  );
}
