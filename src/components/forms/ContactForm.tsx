'use client';

import { useState } from 'react';
import { useToast } from '@/components/Providers';

export function ContactForm() {
  const { push } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '', website: '' });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        push(data.error || 'Could not send your message.', 'error');
      } else {
        setDone(true);
        push(data.message || 'Message sent.');
      }
    } catch {
      push('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="border border-ink-600 bg-ink-800 p-8">
        <div className="stripe" />
        <h2 className="display-md mt-5 text-bone">Message received</h2>
        <p className="mt-3 text-bone-400">We reply within one working day. For urgent sizing questions, message us on WhatsApp.</p>
        <button type="button" onClick={() => { setDone(false); setForm({ name: '', email: '', phone: '', subject: '', message: '', website: '' }); }} className="btn-outline btn-sm mt-6">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="border border-ink-600 bg-ink-800 p-6 sm:p-8">
      <h2 className="display-md text-bone">Send a message</h2>
      <p className="mt-2 text-sm text-bone-400">Sizing advice, wholesale enquiries, custom orders or support.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="label">
            Your name
          </label>
          <input id="c-name" required value={form.name} onChange={update('name')} className="input" />
        </div>
        <div>
          <label htmlFor="c-email" className="label">
            Email
          </label>
          <input id="c-email" type="email" required value={form.email} onChange={update('email')} className="input" />
        </div>
        <div>
          <label htmlFor="c-phone" className="label">
            Phone / WhatsApp
          </label>
          <input id="c-phone" value={form.phone} onChange={update('phone')} className="input" />
        </div>
        <div>
          <label htmlFor="c-subject" className="label">
            Subject
          </label>
          <input id="c-subject" required value={form.subject} onChange={update('subject')} className="input" placeholder="Sizing, order, wholesale…" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="c-message" className="label">
            Message
          </label>
          <textarea id="c-message" required rows={5} value={form.message} onChange={update('message')} className="input" />
        </div>
      </div>
      <input
        type="text"
        name="website"
        value={form.website}
        onChange={update('website')}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <button type="submit" disabled={loading} className="btn-primary btn-md mt-6">
        {loading ? 'Sending…' : 'Send Message'}
      </button>
    </form>
  );
}
