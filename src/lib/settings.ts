import { getDb } from './db';
import { safeJsonParse } from './format';

/**
 * Every editable brand/site value lives here. The admin dashboard writes to the
 * `settings` table using flattened keys (e.g. `brand.name`), and the storefront
 * always falls back to these defaults when a value is missing.
 */
export const DEFAULT_SETTINGS = {
  brand: {
    name: 'Gaaba Sport',
    tagline: 'Train Hard. Fight Strong.',
    short_description:
      'Boxing and combat-sports equipment engineered for fighters who take the work seriously. Built in Sialkot, worn in gyms everywhere.',
    logo: '',
    logo_light: '',
    favicon: '',
    founded: '2018',
    currency: 'USD',
    announcement: 'Free shipping on orders over $150',
    footer_note: 'Discipline in every stitch. Power in every round.',
  },
  home: {
    hero_eyebrow: 'GAABA SPORT · COMBAT COLLECTION',
    hero_title: 'TRAIN HARD. FIGHT STRONG.',
    hero_subtitle:
      'Fight-grade gloves, wraps and gym equipment built for daily work. No gimmicks. No shortcuts. Just gear that holds up round after round.',
    hero_cta_text: 'Shop The Collection',
    hero_cta_link: '/shop',
    hero_secondary_text: 'Build Your Kit',
    hero_secondary_link: '/build-your-kit',
    collections_title: 'Featured Collections',
    collections_subtitle: 'Nine categories. One standard. Pick your corner.',
    arrivals_title: 'New Arrivals',
    arrivals_subtitle: 'Fresh out of the workshop and ready for the next session.',
    promo_title: 'Seasonal Offers',
    promo_subtitle: 'Limited-time savings on fight camp essentials.',
    kit_title: 'Build Your Kit',
    kit_subtitle: 'Tell us your level. We will put together the right bundle — and save you money doing it.',
    reviews_title: 'Fighters Speak',
    reviews_subtitle: 'Verified reviews from boxers, coaches and gym owners.',
    catalog_title: 'The Gaaba Catalog',
    catalog_subtitle: 'Preview or download the full product catalog — including wholesale and seasonal offers.',
    showcase_title: 'The Roster',
    showcase_subtitle: 'Fighters, coaches, gyms and events that carry the Gaaba name.',
    blog_title: 'From The Corner',
    blog_subtitle: 'Workouts, beginner guides, glove care and product advice.',
    newsletter_title: 'Join The Corner',
    newsletter_subtitle: 'Training notes, new drops and members-only offers. No spam. Unsubscribe anytime.',
  },
  contact: {
    phone: '+92 300 0000000',
    whatsapp: '923000000000',
    whatsapp_message: 'Hi Gaaba Sport, I have a question about your products.',
    email: 'hello@gaabasport.com',
    support_email: 'orders@gaabasport.com',
    address: 'Small Industrial Estate, Defence Road',
    city: 'Sialkot',
    country: 'Pakistan',
    hours: 'Mon – Sat · 9:00 AM – 7:00 PM PKT',
    map_embed: '',
    map_link: 'https://maps.google.com/?q=Sialkot,Pakistan',
  },
  social: {
    instagram: 'https://instagram.com/gaabasport',
    facebook: 'https://facebook.com/gaabasport',
    youtube: 'https://youtube.com/@gaabasport',
    tiktok: 'https://tiktok.com/@gaabasport',
    x: '',
  },
  shipping: {
    free_threshold: 150,
    standard_rate: 9,
    express_rate: 24,
    standard_eta: '3–5 business days',
    express_eta: '1–2 business days',
    international_note: 'International orders ship with tracked express couriers. Duties and taxes are calculated at checkout where applicable.',
  },
  payment: {
    cod_enabled: true,
    bank_enabled: true,
    bank_details: 'Gaaba Sport Pvt Ltd · Account 0000-0000-0000 · Bank Name · SWIFT XXXXXXXX',
    card_enabled: true,
    card_note: 'Card payments run in demo mode until a live gateway key is configured.',
  },
  seo: {
    title: 'Gaaba Sport — Train Hard. Fight Strong.',
    description:
      'Premium boxing gloves, hand wraps, punching bags, protective gear, apparel and gym equipment. Built for fighters.',
    og_image: '',
  },
  system: {
    low_stock_threshold: 5,
    wholesale_discount: 40,
    tax_rate: 0,
    notify_email: '',
  },
};

export type Settings = typeof DEFAULT_SETTINGS;

function flatten(obj: Record<string, unknown>, prefix = ''): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flatten(v as Record<string, unknown>, key));
    } else {
      out[key] = v;
    }
  }
  return out;
}

function unflatten(flat: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(flat)) {
    const parts = key.split('.');
    let cursor: Record<string, unknown> = out;
    parts.forEach((part, i) => {
      if (i === parts.length - 1) {
        cursor[part] = value;
      } else {
        cursor[part] = (cursor[part] as Record<string, unknown>) || {};
        cursor = cursor[part] as Record<string, unknown>;
      }
    });
  }
  return out;
}

export function flattenSettings(obj: Record<string, unknown>): Record<string, unknown> {
  return flatten(obj);
}

/** Reads all settings, merged over defaults. */
export function getSettings(): Settings {
  const rows = getDb().prepare('SELECT key, value FROM settings').all() as { key: string; value: string }[];
  const flat: Record<string, unknown> = {};
  for (const row of rows) {
    const def = flatten(DEFAULT_SETTINGS as unknown as Record<string, unknown>)[row.key];
    flat[row.key] = safeJsonParse(row.value, def ?? row.value);
  }
  const merged = unflatten(flat) as Settings;
  // Guarantee every default key exists even if the stored object is partial.
  for (const [group, values] of Object.entries(DEFAULT_SETTINGS)) {
    const g = group as keyof Settings;
    merged[g] = { ...(values as Record<string, unknown>), ...((merged[g] as Record<string, unknown>) || {}) } as never;
  }
  return merged;
}

export function updateSettings(patch: Record<string, unknown>) {
  const db = getDb();
  const allowed = flatten(DEFAULT_SETTINGS as unknown as Record<string, unknown>);
  const stmt = db.prepare(
    `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
  );
  const tx = db.transaction((entries: [string, unknown][]) => {
    for (const [key, value] of entries) {
      if (!(key in allowed)) continue;
      stmt.run(key, JSON.stringify(value));
    }
  });
  tx(Object.entries(patch));
}
