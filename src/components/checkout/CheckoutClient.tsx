'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import { useCart } from '@/components/cart/CartContext';
import { useToast } from '@/components/Providers';
import { formatMoney, mediaUrl } from '@/lib/format';
import type { Customer } from '@/lib/types';

interface CheckoutProps {
  currency: string;
  shipping: { free_threshold: number; standard_rate: number; express_rate: number; standard_eta: string; express_eta: string };
  payment: { cod_enabled: boolean; bank_enabled: boolean; bank_details: string; card_enabled: boolean; card_note: string };
  taxRate: number;
  customer: Customer | null;
  defaultCountry: string;
}

export function CheckoutClient({ currency, shipping, payment, taxRate, customer, defaultCountry }: CheckoutProps) {
  const router = useRouter();
  const { push } = useToast();
  const { lines, subtotal, discount, promo, promoValid, applyPromo, removePromo, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [code, setCode] = useState('');

  const [form, setForm] = useState({
    name: customer?.name || '',
    email: customer?.email || '',
    phone: customer?.phone || '',
    address: customer?.address || '',
    city: customer?.city || '',
    state: customer?.state || '',
    postal_code: customer?.postal_code || '',
    country: customer?.country || defaultCountry,
    notes: '',
  });
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank' | 'card'>(
    payment.cod_enabled ? 'cod' : payment.bank_enabled ? 'bank' : 'card',
  );

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="shell py-20 text-center text-bone-400">Loading checkout…</div>;

  if (lines.length === 0) {
    return (
      <div className="shell py-20 text-center">
        <h1 className="display-lg text-bone">Your bag is empty</h1>
        <p className="mt-3 text-bone-400">Add some gear before checking out.</p>
        <Link href="/shop" className="btn-primary btn-lg mt-8">
          Shop The Collection
        </Link>
      </div>
    );
  }

  const shippingCost =
    shippingMethod === 'express' ? shipping.express_rate : subtotal >= shipping.free_threshold ? 0 : shipping.standard_rate;
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * (taxRate / 100) * 100) / 100;
  const total = Math.round((taxable + tax + shippingCost) * 100) / 100;

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  async function applyCode(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    const result = await applyPromo(code);
    if (result.ok) {
      push(`Code ${code.toUpperCase()} applied.`);
      setCode('');
    } else {
      push(result.error || 'Invalid code.', 'error');
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: { name: form.name, email: form.email, phone: form.phone },
          address: {
            address: form.address,
            city: form.city,
            state: form.state,
            postal_code: form.postal_code,
            country: form.country,
          },
          shippingMethod,
          paymentMethod,
          items: lines.map((line) => ({
            type: line.type,
            productId: line.productId,
            bundleId: line.bundleId,
            variant: line.variant,
            quantity: line.quantity,
          })),
          discountCode: promoValid && promo ? promo.code : undefined,
          notes: form.notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not place your order. Please check your details.');
        setSubmitting(false);
        return;
      }
      clear();
      push('Order placed. Thank you.');
      router.push(`/order/${data.orderNumber}?token=${data.accessToken}`);
    } catch {
      setError('Network error. Please try again.');
      setSubmitting(false);
    }
  }

  const field = (key: keyof typeof form, label: string, type = 'text', required = true, placeholder = '') => (
    <div>
      <label htmlFor={`co-${key}`} className="label">
        {label}
      </label>
      <input
        id={`co-${key}`}
        type={type}
        required={required}
        value={form[key]}
        onChange={update(key)}
        placeholder={placeholder}
        className="input"
        autoComplete={key === 'email' ? 'email' : key === 'name' ? 'name' : key === 'phone' ? 'tel' : 'on'}
      />
    </div>
  );

  return (
    <div className="shell py-10 lg:py-16">
      <p className="eyebrow">Checkout</p>
      <h1 className="display-lg mt-2 text-bone">Finish Strong</h1>
      {!customer && (
        <p className="mt-3 text-sm text-bone-400">
          Have an account?{' '}
          <Link href="/account" className="text-blood hover:underline">
            Sign in
          </Link>{' '}
          for faster checkout.
        </p>
      )}

      <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          <section className="border border-ink-600 bg-ink-800 p-6">
            <h2 className="font-display text-2xl font-extrabold uppercase text-bone">1. Contact</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">{field('name', 'Full name')}</div>
              {field('email', 'Email', 'email')}
              {field('phone', 'Phone', 'tel')}
            </div>
          </section>

          <section className="border border-ink-600 bg-ink-800 p-6">
            <h2 className="font-display text-2xl font-extrabold uppercase text-bone">2. Shipping address</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">{field('address', 'Street address')}</div>
              {field('city', 'City')}
              {field('state', 'State / Province', 'text', false)}
              {field('postal_code', 'Postal code')}
              {field('country', 'Country')}
            </div>
          </section>

          <section className="border border-ink-600 bg-ink-800 p-6">
            <h2 className="font-display text-2xl font-extrabold uppercase text-bone">3. Shipping method</h2>
            <div className="mt-5 space-y-3">
              {(['standard', 'express'] as const).map((method) => {
                const cost = method === 'express' ? shipping.express_rate : subtotal >= shipping.free_threshold ? 0 : shipping.standard_rate;
                return (
                  <label
                    key={method}
                    className={`flex cursor-pointer items-center justify-between border p-4 transition-colors ${
                      shippingMethod === method ? 'border-blood bg-ink' : 'border-ink-500 hover:border-bone-400'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shipping"
                        checked={shippingMethod === method}
                        onChange={() => setShippingMethod(method)}
                        className="h-4 w-4 accent-blood"
                      />
                      <span>
                        <span className="block font-display text-lg font-bold uppercase text-bone">
                          {method === 'standard' ? 'Standard' : 'Express'}
                        </span>
                        <span className="text-xs text-bone-400">{method === 'standard' ? shipping.standard_eta : shipping.express_eta}</span>
                      </span>
                    </span>
                    <span className="font-display text-lg font-bold text-bone">{cost === 0 ? 'Free' : formatMoney(cost, currency)}</span>
                  </label>
                );
              })}
            </div>
          </section>

          <section className="border border-ink-600 bg-ink-800 p-6">
            <h2 className="font-display text-2xl font-extrabold uppercase text-bone">4. Payment</h2>
            <div className="mt-5 space-y-3">
              {payment.cod_enabled && (
                <label className={`flex cursor-pointer items-start gap-3 border p-4 ${paymentMethod === 'cod' ? 'border-blood bg-ink' : 'border-ink-500 hover:border-bone-400'}`}>
                  <input type="radio" name="payment" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="mt-1 h-4 w-4 accent-blood" />
                  <span>
                    <span className="block font-display text-lg font-bold uppercase text-bone">Cash on delivery</span>
                    <span className="text-xs text-bone-400">Pay the courier when your order arrives.</span>
                  </span>
                </label>
              )}
              {payment.bank_enabled && (
                <label className={`flex cursor-pointer items-start gap-3 border p-4 ${paymentMethod === 'bank' ? 'border-blood bg-ink' : 'border-ink-500 hover:border-bone-400'}`}>
                  <input type="radio" name="payment" checked={paymentMethod === 'bank'} onChange={() => setPaymentMethod('bank')} className="mt-1 h-4 w-4 accent-blood" />
                  <span>
                    <span className="block font-display text-lg font-bold uppercase text-bone">Bank transfer</span>
                    <span className="text-xs text-bone-400">Transfer the total and we will confirm by email.</span>
                    {paymentMethod === 'bank' && <span className="mt-2 block whitespace-pre-line border border-ink-500 p-3 text-xs text-bone-300">{payment.bank_details}</span>}
                  </span>
                </label>
              )}
              {payment.card_enabled && (
                <label className={`flex cursor-pointer items-start gap-3 border p-4 ${paymentMethod === 'card' ? 'border-blood bg-ink' : 'border-ink-500 hover:border-bone-400'}`}>
                  <input type="radio" name="payment" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} className="mt-1 h-4 w-4 accent-blood" />
                  <span>
                    <span className="block font-display text-lg font-bold uppercase text-bone">Credit / debit card</span>
                    <span className="text-xs text-bone-400">{payment.card_note}</span>
                  </span>
                </label>
              )}
            </div>
          </section>

          <section className="border border-ink-600 bg-ink-800 p-6">
            <label htmlFor="co-notes" className="label">
              Order notes (optional)
            </label>
            <textarea id="co-notes" rows={3} value={form.notes} onChange={update('notes')} className="input" placeholder="Delivery instructions, sizing questions…" />
          </section>
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-24 border border-ink-600 bg-ink-800 p-6">
            <h2 className="font-display text-2xl font-extrabold uppercase text-bone">Order Summary</h2>
            <ul className="mt-5 divide-y divide-ink-600">
              {lines.map((line) => (
                <li key={line.key} className="flex items-center gap-3 py-3">
                  <img src={mediaUrl(line.image)} alt="" className="h-14 w-14 shrink-0 bg-bone-200 object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base font-bold uppercase text-bone">{line.name}</p>
                    <p className="text-xs text-bone-400">
                      {line.quantity} × {formatMoney(line.unitPrice, currency)}
                      {line.variant && ` · ${line.variant}`}
                    </p>
                  </div>
                  <span className="font-display text-base font-bold text-bone">{formatMoney(line.unitPrice * line.quantity, currency)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 border-t border-ink-600 pt-5">
              <div className="flex gap-2">
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Promo code"
                  aria-label="Promo code"
                  className="input px-3 py-2 uppercase"
                />
                <button type="button" onClick={applyCode} className="btn-outline btn-sm">
                  Apply
                </button>
              </div>
              {promo && (
                <div className="mt-3 flex items-center justify-between border border-ink-500 px-3 py-2 text-xs">
                  <span className={promoValid ? 'text-bone' : 'text-bone-500'}>
                    {promo.code}
                    {!promoValid && ` — minimum ${formatMoney(promo.min_order, currency)}`}
                  </span>
                  <button type="button" onClick={removePromo} className="text-blood hover:underline">
                    Remove
                  </button>
                </div>
              )}
            </div>

            <dl className="mt-5 space-y-3 border-t border-ink-600 pt-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-bone-400">Subtotal</dt>
                <dd className="text-bone">{formatMoney(subtotal, currency)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-bone-400">Discount ({promo?.code})</dt>
                  <dd className="text-blood">−{formatMoney(discount, currency)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-bone-400">Shipping</dt>
                <dd className="text-bone">{shippingCost === 0 ? 'Free' : formatMoney(shippingCost, currency)}</dd>
              </div>
              {tax > 0 && (
                <div className="flex justify-between">
                  <dt className="text-bone-400">Tax</dt>
                  <dd className="text-bone">{formatMoney(tax, currency)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-ink-600 pt-4">
                <dt className="font-display text-lg font-bold uppercase text-bone">Total</dt>
                <dd className="font-display text-3xl font-extrabold text-bone">{formatMoney(total, currency)}</dd>
              </div>
            </dl>

            {error && <p className="mt-4 border border-blood bg-ink p-3 text-sm text-bone">{error}</p>}

            <button type="submit" disabled={submitting} className="btn-primary btn-lg mt-6 w-full">
              {submitting ? 'Placing order…' : 'Place Order'}
              <ArrowRight className="h-5 w-5" />
            </button>
            <p className="mt-3 flex items-center justify-center gap-2 text-xs text-bone-500">
              <Lock className="h-3.5 w-3.5" />
              Encrypted checkout · 30-day returns
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
