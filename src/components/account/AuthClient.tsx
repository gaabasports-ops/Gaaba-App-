'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useToast } from '@/components/Providers';
import { cn } from '@/lib/format';

export function AuthClient() {
  const router = useRouter();
  const { push } = useToast();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [devLink, setDevLink] = useState('');

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : mode === 'register' ? '/api/auth/register' : '/api/auth/forgot-password';
      const payload =
        mode === 'login'
          ? { email: form.email, password: form.password, kind: 'customer' }
          : mode === 'register'
            ? { name: form.name, email: form.email, phone: form.phone, password: form.password }
            : { email: form.email, kind: 'customer' };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        push(data.error || 'Something went wrong.', 'error');
        setLoading(false);
        return;
      }
      if (mode === 'forgot') {
        setMessage(data.message || 'Check your inbox for a reset link.');
        setDevLink(data.devResetUrl || '');
        setLoading(false);
        return;
      }
      push(mode === 'login' ? `Welcome back, ${data.user?.name || ''}.` : 'Account created.');
      router.push('/account');
      router.refresh();
    } catch {
      push('Network error. Please try again.', 'error');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md border border-ink-600 bg-ink-800 p-6 sm:p-8">
      <div className="flex border-b border-ink-600">
        {(['login', 'register'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setMode(tab);
              setMessage('');
            }}
            className={cn(
              'flex-1 pb-3 font-display text-lg font-bold uppercase tracking-wider transition-colors',
              mode === tab ? 'border-b-2 border-blood text-bone' : 'text-bone-500 hover:text-bone',
            )}
          >
            {tab === 'login' ? 'Sign in' : 'Create account'}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4">
        {mode === 'register' && (
          <div>
            <label htmlFor="a-name" className="label">
              Full name
            </label>
            <input id="a-name" required value={form.name} onChange={update('name')} className="input" autoComplete="name" />
          </div>
        )}
        <div>
          <label htmlFor="a-email" className="label">
            Email
          </label>
          <input id="a-email" type="email" required value={form.email} onChange={update('email')} className="input" autoComplete="email" />
        </div>
        {mode === 'register' && (
          <div>
            <label htmlFor="a-phone" className="label">
              Phone (optional)
            </label>
            <input id="a-phone" value={form.phone} onChange={update('phone')} className="input" autoComplete="tel" />
          </div>
        )}
        {mode !== 'forgot' && (
          <div>
            <label htmlFor="a-password" className="label">
              Password
            </label>
            <input
              id="a-password"
              type="password"
              required
              minLength={mode === 'register' ? 8 : 1}
              value={form.password}
              onChange={update('password')}
              className="input"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
            {mode === 'register' && <p className="mt-1 text-xs text-bone-500">At least 8 characters.</p>}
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
          {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Send Reset Link'}
        </button>
      </form>

      <div className="mt-5 flex justify-between text-sm text-bone-400">
        {mode === 'forgot' ? (
          <button type="button" onClick={() => setMode('login')} className="hover:text-blood">
            ← Back to sign in
          </button>
        ) : (
          <button type="button" onClick={() => setMode('forgot')} className="hover:text-blood">
            Forgot password?
          </button>
        )}
        <Link href="/track-order" className="hover:text-blood">
          Track an order
        </Link>
      </div>
    </div>
  );
}
