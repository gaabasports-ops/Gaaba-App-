import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { NewsletterForm } from '@/components/forms/NewsletterForm';
import { FacebookIcon, InstagramIcon, TiktokIcon, WhatsAppIcon, XIcon, YoutubeIcon } from '@/components/ui/SocialIcons';
import { listPolicies } from '@/lib/data/content';
import { listCategories } from '@/lib/data/products';
import { getSettings } from '@/lib/settings';

export function SiteFooter() {
  const settings = getSettings();
  const categories = listCategories();
  const policies = listPolicies();
  const social = settings.social;
  const year = new Date().getFullYear();

  const socials = [
    { href: social.instagram, label: 'Instagram', Icon: InstagramIcon },
    { href: social.facebook, label: 'Facebook', Icon: FacebookIcon },
    { href: social.youtube, label: 'YouTube', Icon: YoutubeIcon },
    { href: social.tiktok, label: 'TikTok', Icon: TiktokIcon },
    { href: social.x, label: 'X', Icon: XIcon },
  ].filter((s) => Boolean(s.href));

  return (
    <footer className="border-t border-ink-600 bg-ink text-bone">
      <div className="shell grid gap-10 py-14 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          <Logo logo={settings.brand.logo} name={settings.brand.name} size="lg" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-bone-400">{settings.brand.short_description}</p>
          <p className="mt-6 font-display text-2xl font-extrabold uppercase tracking-tight text-bone">{settings.brand.tagline}</p>
          <div className="mt-6 flex items-center gap-3">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="grid h-10 w-10 place-items-center border border-ink-500 text-bone-300 transition-colors hover:border-blood hover:text-blood"
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
            {settings.contact.whatsapp && (
              <a
                href={`https://wa.me/${settings.contact.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="grid h-10 w-10 place-items-center border border-ink-500 text-bone-300 transition-colors hover:border-blood hover:text-blood"
              >
                <WhatsAppIcon className="h-5 w-5" />
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5">
          <div>
            <h3 className="eyebrow mb-4">Shop</h3>
            <ul className="space-y-2.5 text-sm">
              {categories.slice(0, 8).map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/shop?category=${cat.slug}`} className="text-bone-300 hover:text-blood">
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/shop?sale=1" className="text-blood hover:underline">
                  Sale
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="eyebrow mb-4">Gaaba</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="text-bone-300 hover:text-blood">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/build-your-kit" className="text-bone-300 hover:text-blood">
                  Build Your Kit
                </Link>
              </li>
              <li>
                <Link href="/showcase" className="text-bone-300 hover:text-blood">
                  Fighters &amp; Gyms
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-bone-300 hover:text-blood">
                  Training
                </Link>
              </li>
              <li>
                <Link href="/catalogs" className="text-bone-300 hover:text-blood">
                  PDF Catalogs
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-bone-300 hover:text-blood">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="eyebrow mb-4">Support</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/track-order" className="text-bone-300 hover:text-blood">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/account" className="text-bone-300 hover:text-blood">
                  My Account
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="text-bone-300 hover:text-blood">
                  Wishlist
                </Link>
              </li>
              {policies.map((policy) => (
                <li key={policy.slug}>
                  <Link href={`/policies/${policy.slug}`} className="text-bone-300 hover:text-blood">
                    {policy.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-3">
          <h3 className="eyebrow mb-4">Join The Corner</h3>
          <p className="mb-4 text-sm text-bone-400">Training notes, new drops and members-only offers.</p>
          <NewsletterForm />
          <div className="mt-8 space-y-1 text-sm text-bone-400">
            <p>{settings.contact.address}</p>
            <p>
              {settings.contact.city}, {settings.contact.country}
            </p>
            <p className="pt-2">
              <a href={`mailto:${settings.contact.email}`} className="hover:text-blood">
                {settings.contact.email}
              </a>
            </p>
            <p>{settings.contact.phone}</p>
          </div>
        </div>
      </div>

      <div className="border-t border-ink-600">
        <div className="shell flex flex-col items-start justify-between gap-3 py-5 text-xs text-bone-500 sm:flex-row sm:items-center">
          <p>
            © {year} {settings.brand.name}. {settings.brand.footer_note}
          </p>
          <div className="flex items-center gap-5">
            <span>Cash on delivery · Bank transfer · Card</span>
            <Link href="/admin" className="text-bone-400 hover:text-blood">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
