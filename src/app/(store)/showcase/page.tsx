import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { listShowcase } from '@/lib/data/content';
import { formatDate, mediaUrl } from '@/lib/format';
import { getSettings } from '@/lib/settings';
import type { ShowcaseItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Fighters, Trainers, Gyms, Events & Sponsors',
  description: 'Meet the Gaaba Sport roster: sponsored fighters, coaches, partner gyms, events and sponsors.',
};

const SECTIONS: { type: string; eyebrow: string; title: string; blurb: string }[] = [
  { type: 'fighter', eyebrow: 'Fighters', title: 'The Roster', blurb: 'Athletes who compete and train in Gaaba equipment.' },
  { type: 'trainer', eyebrow: 'Trainers', title: 'Coaches', blurb: 'The corners behind the fighters.' },
  { type: 'gym', eyebrow: 'Gyms', title: 'Partner Gyms', blurb: 'Clubs outfitted with Gaaba equipment.' },
  { type: 'event', eyebrow: 'Events', title: 'Fight Nights & Sparring', blurb: 'Where to see the roster in action.' },
  { type: 'sponsor', eyebrow: 'Sponsors', title: 'Partners', blurb: 'Brands that support the squad.' },
];

function Card({ item }: { item: ShowcaseItem }) {
  return (
    <article className="flex h-full flex-col border border-ink-600 bg-ink-800">
      <div className="relative aspect-[4/5] overflow-hidden bg-ink-700">
        {item.image ? (
          <img src={mediaUrl(item.image)} alt={item.name} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center bg-ink">
            <span className="font-display text-7xl font-extrabold text-ink-500">{item.name.slice(0, 2).toUpperCase()}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5">
          <h3 className="font-display text-2xl font-extrabold uppercase leading-tight text-bone">{item.name}</h3>
          <p className="mt-1 text-sm text-bone-300">{item.role_title}</p>
          {item.location && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-bone-400">
              <MapPin className="h-3.5 w-3.5 text-blood" />
              {item.location}
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-sm leading-relaxed text-bone-300">{item.description}</p>
          {item.stats.length > 0 && (
            <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-ink-600 pt-4">
              {item.stats.map((stat, i) => (
                <div key={i}>
                  <dt className="font-display text-[11px] font-bold uppercase tracking-wider text-bone-500">{stat.label}</dt>
                  <dd className="font-display text-xl font-extrabold text-bone">{stat.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <div className="mt-5 flex items-center justify-between">
          {item.event_date ? (
            <span className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-bone">
              <Calendar className="h-4 w-4 text-blood" />
              {formatDate(item.event_date)}
            </span>
          ) : (
            <span />
          )}
          {item.link && (
            <Link href={item.link} className="inline-flex items-center gap-1 font-display text-sm font-bold uppercase tracking-wider text-bone hover:text-blood">
              Learn more
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export default function ShowcasePage() {
  const settings = getSettings();
  const items = listShowcase();

  return (
    <div className="bg-ink">
      <header className="border-b border-ink-600 bg-ink-800 py-12 lg:py-20">
        <div className="shell">
          <p className="eyebrow">Showcase</p>
          <h1 className="display-lg mt-2 text-bone">{settings.home.showcase_title}</h1>
          <p className="mt-3 max-w-2xl text-bone-400">{settings.home.showcase_subtitle}</p>
          <nav aria-label="Showcase sections" className="no-scrollbar mt-8 flex gap-2 overflow-x-auto">
            {SECTIONS.map((section) => (
              <a
                key={section.type}
                href={`#${section.type}`}
                className="shrink-0 border border-ink-500 px-4 py-2 font-display text-sm font-bold uppercase tracking-wider text-bone-200 hover:border-blood hover:text-blood"
              >
                {section.eyebrow}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {SECTIONS.map((section, i) => {
        const list = items.filter((item) => item.type === section.type);
        if (!list.length) return null;
        return (
          <section key={section.type} id={section.type} className={i % 2 === 0 ? 'bg-ink py-14 lg:py-20' : 'border-y border-ink-600 bg-ink-800 py-14 lg:py-20'}>
            <div className="shell">
              <p className="eyebrow">{section.eyebrow}</p>
              <h2 className="display-md mt-2 text-bone sm:text-5xl">{section.title}</h2>
              <p className="mt-3 max-w-xl text-bone-400">{section.blurb}</p>
              <div className={`mt-8 grid gap-4 ${section.type === 'sponsor' ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
                {list.map((item) => (
                  <Card key={item.id} item={item} />
                ))}
              </div>
            </div>
          </section>
        );
      })}

      <section className="bg-ink py-16">
        <div className="shell">
          <div className="border border-ink-600 bg-ink-800 p-8 sm:p-12">
            <div className="stripe" />
            <h2 className="display-md mt-5 text-bone sm:text-5xl">Train with us</h2>
            <p className="mt-4 max-w-xl text-bone-400">
              Are you a fighter, coach or gym owner? Tell us what you are building and we will back you with the right kit.
            </p>
            <Link href="/contact" className="btn-primary btn-lg mt-8">
              Get in touch
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
