'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Lock } from 'lucide-react';
import { useToast } from '@/components/Providers';

export default function AdminLoginPage() {
  const router = useRouter();
  const { push } = useToast();
  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [devLink, setDevLink] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch(mode === 'login' ? '/api/auth/login' : '/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode === 'login' ? { email, password, kind: 'admin' } : { email, kind: 'admin' }),
      });
      const data = await res.json();
      if (!res.ok) {
        push(data.error || 'Sign in failed.', 'error');
        setLoading(false);
        return;
      }
      if (mode === 'forgot') {
        setMessage(data.message || 'If that account exists, a reset link has been sent.');
        setDevLink(data.devResetUrl || '');
        setLoading(false);
        return;
      }
      push(`Signed in as ${data.user?.name || 'admin'}.`);
      router.push('/admin');
      router.refresh();
    } catch {
      push('Network error. Please try again.', 'error');
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-ink px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="font-display text-4xl font-extrabold uppercase tracking-tight text-bone">
            GAABA<span className="text-blood">.</span>ADMIN
          </p>
          <p className="mt-2 text-sm text-bone-400">Staff access only. All activity is logged.</p>
        </div>
        <form onSubmit={submit} className="border border-ink-600 bg-ink-800 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center bg-ink-600 text-blood">
              <Lock className="h-5 w-5" />
            </span>
            <h1 className="display-md text-bone">{mode === 'login' ? 'Admin sign in' : 'Reset password'}</h1>
          </div>
          <div className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="label">
                Work email
              </label>
              <input id="admin-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" autoComplete="username" />
            </div>
            {mode === 'login' && (
              <div>
                <label htmlFor="admin-password" className="label">
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input"
                  autoComplete="current-password"
                />
              </div>
            )}
            {message && (
              <div className="border border-ink-500 bg-ink p-3 text-sm text-bone-300">
                <p>{message}</p>
                {devLink && (
                  <Link href={devLink.replace(/^https?:\/\/[^/]+/, '')} className="mt-2 inline-block text-blood hover:underline">
                    Development mode: open reset link
                  </Link>
                )}
              </div>
            )}
            <button type="submit" disabled={loading} className="btn-primary btn-md w-full">
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Send Reset Link'}
            </button>
          </div>
          <div className="mt-5 flex items-center justify-between text-sm text-bone-400">
            {mode === 'login' ? (
              <button type="button" onClick={() => setMode('forgot')} className="hover:text-blood">
                Forgot password?
              </button>
            ) : (
              <button type="button" onClick={() => setMode('login')} className="hover:text-blood">
                ← Back to sign in
              </button>
            )}
            <Link href="/" className="hover:text-blood">
              Back to store
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
