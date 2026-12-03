'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import { useToast } from '@/components/Providers';
import { cn } from '@/lib/format';

export function ReviewForm({ productId }: { productId: number }) {
  const { push } = useToast();
  const [rating, setRating] = useState(5);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId, customer_name: name, customer_email: email, rating, title, body }),
      });
      const data = await res.json();
      if (!res.ok) {
        push(data.error || 'Could not submit your review.', 'error');
      } else {
        setDone(true);
        push(data.message || 'Thanks for your review.');
      }
    } catch {
      push('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="border border-ink-500 bg-ink p-6">
        <p className="font-display text-xl font-bold uppercase text-bone">Review submitted</p>
        <p className="mt-2 text-sm text-bone-400">Thanks. Your review will appear once it has been approved.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 border border-ink-500 bg-ink p-6">
      <h3 className="font-display text-xl font-bold uppercase text-bone">Write a review</h3>
      <div>
        <span className="label">Rating</span>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              className={cn('p-1 transition-colors', n <= rating ? 'text-blood' : 'text-ink-500 hover:text-bone-400')}
            >
              <Star className="h-6 w-6" fill={n <= rating ? 'currentColor' : 'none'} />
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="review-name" className="label">
            Your name
          </label>
          <input id="review-name" required value={name} onChange={(e) => setName(e.target.value)} className="input" />
        </div>
        <div>
          <label htmlFor="review-email" className="label">
            Email (not published)
          </label>
          <input id="review-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
        </div>
      </div>
      <div>
        <label htmlFor="review-title" className="label">
          Headline
        </label>
        <input id="review-title" required value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder="Sum it up in a few words" />
      </div>
      <div>
        <label htmlFor="review-body" className="label">
          Your review
        </label>
        <textarea id="review-body" required rows={4} value={body} onChange={(e) => setBody(e.target.value)} className="input" placeholder="How does it hold up in training?" />
      </div>
      <button type="submit" disabled={loading} className="btn-primary btn-md">
        {loading ? 'Submitting…' : 'Submit Review'}
      </button>
    </form>
  );
}
