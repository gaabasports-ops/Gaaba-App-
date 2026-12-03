import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { mediaUrl } from '@/lib/format';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Our Story',
  description: 'Gaaba Sport — built for fighters. Our story, mission, quality standards and commitment to gyms and athletes.',
};

const STANDARDS = [
  {
    number: '01',
    title: 'Materials that earn their place',
    body: 'Full-grain leather where it takes impact. High-density foams that keep their shape. Reinforced stitching at every stress point. Nothing decorative that does not make the product better.',
  },
  {
    number: '02',
    title: 'Tested in real camps',
    body: 'Every product goes through a full fight camp with working fighters and coaches before it launches. If it does not hold up in the gym, it does not ship.',
  },
  {
    number: '03',
    title: 'Protection first',
    body: 'Gloves are designed to be worn with wraps. Attached thumbs, locked cuffs and honest padding are standard — not upgrades.',
  },
  {
    number: '04',
    title: 'Consistency, batch after batch',
    body: 'The pair you buy next year should feel like the pair you buy today. We keep the specification fixed and inspect every run.',
  },
];

export default function AboutPage() {
  const settings = getSettings();
  const { brand } = settings;

  return (
    <div className="bg-ink">
      <section className="relative overflow-hidden border-b border-ink-600">
        <img src={mediaUrl('seed/editorial/hero-1.jpg')} alt="" className="absolute inset-0 h-full w-full object-cover object-right" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/40" />
        <div className="shell relative py-20 lg:py-28">
          <p className="eyebrow">About {brand.name}</p>
          <h1 className="display-xl mt-4 max-w-4xl text-bone">{brand.tagline}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-bone-300">{brand.short_description}</p>
        </div>
      </section>

      <section className="bg-bone py-16 text-ink lg:py-24">
        <div className="shell grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">Our story</p>
            <h2 className="display-lg mt-3 text-ink">Born in the gym, not the boardroom</h2>
          </Reveal>
          <div className="space-y-5 text-base leading-relaxed text-ink-300 lg:col-span-7">
            <p>
              {brand.name} started in {brand.founded || '2018'} with a simple frustration: fighters were choosing between equipment that looked good and equipment
              that actually protected them. We wanted both — and we were not willing to compromise on either.
            </p>
            <p>
              We work with coaches and athletes from the first sketch. Weight distribution, cuff length, padding density, seam placement — every decision is
              made by people who spend their evenings in a gym, not by a spreadsheet.
            </p>
            <p>
              Today the range covers nine categories, from fight gloves to gym timers. The standard has not changed: if a product does not make the work better,
              we do not make it.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-ink py-16 lg:py-24">
        <div className="shell">
          <Reveal>
            <p className="eyebrow">Mission</p>
            <h2 className="display-lg mt-3 max-w-3xl text-bone">Make serious training accessible to everyone who is willing to do the work</h2>
            <p className="mt-5 max-w-2xl text-bone-400">
              Whether you are wrapping your hands for the first time or preparing for your tenth bout, the gear should never be the thing that holds you back.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STANDARDS.map((item, i) => (
              <Reveal key={item.number} delay={i * 70}>
                <div className="h-full border border-ink-600 bg-ink-800 p-6">
                  <p className="font-display text-4xl font-extrabold text-blood">{item.number}</p>
                  <h3 className="mt-4 font-display text-xl font-bold uppercase leading-tight text-bone">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-bone-400">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-ink-600 bg-ink-800 py-16 lg:py-24">
        <div className="shell grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <img src={mediaUrl('seed/editorial/hero-2.jpg')} alt="Fighter preparing in the gym" className="aspect-[4/3] w-full object-cover" />
          </div>
          <div className="lg:col-span-6">
            <p className="eyebrow">Fighters &amp; gyms</p>
            <h2 className="display-lg mt-3 text-bone">Built with the people who use it</h2>
            <p className="mt-5 leading-relaxed text-bone-300">
              We sponsor athletes, outfit partner gyms and run open sparring events because the feedback loop matters. Our roster tests new products in real
              training, and their notes go straight back to the workshop.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-bone-300">
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-blood" />
                Sponsored fighters across multiple weight classes
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-blood" />
                Partner gyms outfitted with bags, mitts and timers
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-blood" />
                Quarterly fight nights and monthly open sparring
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-blood" />
                Wholesale and custom outfitting for clubs and retailers
              </li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/showcase" className="btn-primary btn-md">
                Meet the roster
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/catalogs" className="btn-outline btn-md">
                Download the catalog
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-ink py-16 lg:py-24">
        <div className="shell">
          <div className="border border-ink-600 bg-ink-800 p-8 sm:p-12">
            <div className="stripe" />
            <h2 className="display-lg mt-6 text-bone">Ready to do the work?</h2>
            <p className="mt-4 max-w-xl text-bone-400">Start with the right kit. We will help you pick it.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-primary btn-lg">
                Shop The Collection
              </Link>
              <Link href="/build-your-kit" className="btn-outline btn-lg">
                Build Your Kit
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
