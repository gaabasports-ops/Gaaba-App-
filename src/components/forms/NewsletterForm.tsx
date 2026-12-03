'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useToast } from '@/components/Providers';

export function NewsletterForm({ theme = 'dark' }: { theme?: 'dark' | 'light' }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const { push } = useToast();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        push(data.error || 'Could not subscribe. Please check your email.', 'error');
      } else {
        setDone(true);
        setEmail('');
        push(data.message || 'You are on the list.');
      }
    } catch {
      push('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <p className={theme === 'dark' ? 'font-display text-xl font-bold uppercase text-bone' : 'font-display text-xl font-bold uppercase text-ink'}>
        You are in. Watch your inbox.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="flex w-full max-w-xl flex-col gap-3 sm:flex-row">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
        className={theme === 'dark' ? 'input flex-1' : 'input-bone flex-1'}
      />
      <button type="submit" disabled={loading} className="btn-primary btn-md">
        {loading ? 'Joining…' : 'Join'}
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
