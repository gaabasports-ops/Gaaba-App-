'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/format';
import type { Faq } from '@/lib/types';

export function FaqAccordion({ faqs }: { faqs: Faq[] }) {
  const [open, setOpen] = useState<number | null>(faqs[0]?.id ?? null);
  return (
    <div className="divide-y divide-ink-600 border-y border-ink-600">
      {faqs.map((faq) => {
        const isOpen = open === faq.id;
        return (
          <div key={faq.id}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : faq.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 py-5 text-left"
            >
              <span className="font-display text-xl font-bold uppercase leading-tight text-bone">{faq.question}</span>
              <ChevronDown className={cn('h-5 w-5 shrink-0 text-blood transition-transform', isOpen && 'rotate-180')} />
            </button>
            {isOpen && <p className="pb-5 pr-8 text-sm leading-relaxed text-bone-300">{faq.answer}</p>}
          </div>
        );
      })}
    </div>
  );
}
