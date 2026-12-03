import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { ContactForm } from '@/components/forms/ContactForm';
import { FaqAccordion } from '@/components/ui/FaqAccordion';
import { FacebookIcon, InstagramIcon, TiktokIcon, WhatsAppIcon, XIcon, YoutubeIcon } from '@/components/ui/SocialIcons';
import { listFaqs } from '@/lib/data/content';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Contact Gaaba Sport for sizing advice, order support, wholesale enquiries and gym outfitting.',
};

export default function ContactPage() {
  const settings = getSettings();
  const { contact, social, brand } = settings;
  const faqs = listFaqs();
  const whatsappUrl = `https://wa.me/${contact.whatsapp.replace(/[^\d]/g, '')}${contact.whatsapp_message ? `?text=${encodeURIComponent(contact.whatsapp_message)}` : ''}`;

  const socials = [
    { href: social.instagram, label: 'Instagram', Icon: InstagramIcon },
    { href: social.facebook, label: 'Facebook', Icon: FacebookIcon },
    { href: social.youtube, label: 'YouTube', Icon: YoutubeIcon },
    { href: social.tiktok, label: 'TikTok', Icon: TiktokIcon },
    { href: social.x, label: 'X', Icon: XIcon },
  ].filter((s) => Boolean(s.href));

  return (
    <div className="bg-ink">
      <header className="border-b border-ink-600 bg-ink-800 py-12 lg:py-20">
        <div className="shell">
          <p className="eyebrow">Contact</p>
          <h1 className="display-lg mt-2 text-bone">Talk to the corner</h1>
          <p className="mt-3 max-w-2xl text-bone-400">
            Sizing advice, order support, wholesale and custom gym outfitting. Real people, straight answers.
          </p>
        </div>
      </header>

      <section className="shell grid gap-10 py-12 lg:grid-cols-12 lg:py-16">
        <div className="space-y-6 lg:col-span-5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 border border-ink-500 bg-ink-800 p-5 transition-colors hover:border-blood"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center bg-ink text-bone">
              <WhatsAppIcon className="h-6 w-6" />
            </span>
            <span>
              <span className="block font-display text-xl font-bold uppercase text-bone">Chat on WhatsApp</span>
              <span className="text-sm text-bone-400">Fastest reply — usually within minutes</span>
            </span>
          </a>

          <div className="border border-ink-600 bg-ink-800 p-6">
            <h2 className="font-display text-xl font-bold uppercase text-bone">Business details</h2>
            <ul className="mt-5 space-y-4 text-sm text-bone-300">
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-blood" />
                <span>
                  <span className="block text-xs uppercase tracking-wider text-bone-500">Email</span>
                  <a href={`mailto:${contact.email}`} className="hover:text-blood">
                    {contact.email}
                  </a>
                  <span className="block text-bone-400">Orders: {contact.support_email}</span>
                </span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-blood" />
                <span>
                  <span className="block text-xs uppercase tracking-wider text-bone-500">Phone</span>
                  <a href={`tel:${contact.phone}`} className="hover:text-blood">
                    {contact.phone}
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blood" />
                <span>
                  <span className="block text-xs uppercase tracking-wider text-bone-500">Location</span>
                  {contact.address}, {contact.city}, {contact.country}
                </span>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blood" />
                <span>
                  <span className="block text-xs uppercase tracking-wider text-bone-500">Hours</span>
                  {contact.hours}
                </span>
              </li>
            </ul>

            <div className="mt-6 flex gap-3 border-t border-ink-600 pt-5">
              {socials.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="grid h-10 w-10 place-items-center border border-ink-500 text-bone-300 hover:border-blood hover:text-blood"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          <div className="border border-ink-600 bg-ink-800 p-6">
            <h2 className="font-display text-xl font-bold uppercase text-bone">Find us</h2>
            {contact.map_embed ? (
              <div className="mt-4 aspect-[4/3] w-full overflow-hidden">
                <iframe src={contact.map_embed} title={`${brand.name} location`} className="h-full w-full border-0 grayscale" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              </div>
            ) : (
              <div className="mt-4 border border-ink-500 bg-ink p-6">
                <p className="font-display text-lg font-bold uppercase text-bone">{brand.name}</p>
                <p className="mt-1 text-sm text-bone-400">
                  {contact.address}, {contact.city}, {contact.country}
                </p>
              </div>
            )}
            {contact.map_link && (
              <a href={contact.map_link} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm mt-4 w-full">
                Open in Maps
              </a>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="border-t border-ink-600 bg-ink-800 py-16 lg:py-20">
          <div className="shell grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow">FAQ</p>
              <h2 className="display-md mt-2 text-bone">Common questions</h2>
              <p className="mt-3 text-sm text-bone-400">
                Still unsure?{' '}
                <Link href="/track-order" className="text-blood hover:underline">
                  Track an order
                </Link>{' '}
                or message us directly.
              </p>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion faqs={faqs} />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
