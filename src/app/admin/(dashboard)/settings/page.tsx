'use client';

import { useEffect, useMemo, useState } from 'react';
import { Upload } from 'lucide-react';
import { useToast } from '@/components/Providers';
import { cn, mediaUrl } from '@/lib/format';

type Settings = Record<string, Record<string, unknown>>;

const GROUP_LABELS: Record<string, string> = {
  brand: 'Brand',
  home: 'Homepage',
  contact: 'Contact',
  social: 'Social',
  shipping: 'Shipping',
  payment: 'Payment',
  seo: 'SEO',
  system: 'System',
};

const LONG_TEXT = new Set([
  'short_description',
  'footer_note',
  'bank_details',
  'international_note',
  'card_note',
  'map_embed',
]);
const IMAGE_KEYS = new Set(['logo', 'logo_light', 'favicon', 'og_image']);

function label(key: string) {
  return key.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

export default function AdminSettingsPage() {
  const { push } = useToast();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [group, setGroup] = useState('brand');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then(async (r) => {
        if (r.status === 403) {
          setDenied(true);
          return null;
        }
        return r.json();
      })
      .then((d) => d && setSettings(d.settings));
  }, []);

  const groups = useMemo(() => (settings ? Object.keys(settings) : []), [settings]);

  if (denied) {
    return (
      <div className="py-16 text-center">
        <p className="font-display text-2xl font-bold uppercase text-bone">You do not have access to site settings</p>
        <p className="mt-2 text-sm text-bone-400">Ask an owner or store manager to make changes.</p>
      </div>
    );
  }
  if (!settings) return <p className="py-16 text-center text-bone-400">Loading settings…</p>;

  const set = (g: string, key: string, value: unknown) =>
    setSettings((prev) => (prev ? { ...prev, [g]: { ...prev[g], [key]: value } } : prev));

  async function upload(g: string, key: string, file: File) {
    setUploading(`${g}.${key}`);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', key === 'og_image' ? 'image' : 'logo');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      set(g, key, data.path);
      push('Image uploaded.');
    } catch (err) {
      push((err as Error).message, 'error');
    } finally {
      setUploading('');
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      push(data.error || 'Could not save settings.', 'error');
      return;
    }
    setSettings(data.settings);
    push('Settings saved.');
  }

  const values = settings[group] || {};

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">System</p>
          <h1 className="display-lg mt-1 text-bone">Site settings</h1>
          <p className="mt-2 max-w-2xl text-sm text-bone-400">
            Everything on the public site — brand, homepage text, contact details, social links, shipping, payment and SEO — is edited here.
          </p>
        </div>
        <button type="submit" disabled={saving} className="btn-primary btn-md self-start sm:self-auto">
          {saving ? 'Saving…' : 'Save settings'}
        </button>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-ink-600">
        {groups.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroup(g)}
            className={cn(
              'shrink-0 px-4 py-3 font-display text-base font-bold uppercase tracking-wider transition-colors',
              group === g ? 'border-b-2 border-blood text-bone' : 'text-bone-500 hover:text-bone',
            )}
          >
            {GROUP_LABELS[g] || g}
          </button>
        ))}
      </div>

      <div className="grid gap-4 border border-ink-600 bg-ink-800 p-5 sm:grid-cols-2 sm:p-6">
        {Object.entries(values).map(([key, value]) => {
          const id = `s-${group}-${key}`;
          const isLong = LONG_TEXT.has(key) || key.includes('description') || key.includes('subtitle');
          return (
            <div key={key} className={isLong || IMAGE_KEYS.has(key) ? 'sm:col-span-2' : ''}>
              <label htmlFor={id} className="label">
                {label(key)}
              </label>
              {typeof value === 'boolean' ? (
                <label className="flex cursor-pointer items-center gap-3 border border-ink-500 bg-ink px-4 py-3">
                  <input type="checkbox" checked={value} onChange={(e) => set(group, key, e.target.checked)} className="h-4 w-4 accent-blood" />
                  <span className="text-sm text-bone">{value ? 'Enabled' : 'Disabled'}</span>
                </label>
              ) : typeof value === 'number' ? (
                <input id={id} type="number" step="any" className="input" value={value} onChange={(e) => set(group, key, Number(e.target.value))} />
              ) : IMAGE_KEYS.has(key) ? (
                <div className="flex items-start gap-3">
                  {value ? <img src={mediaUrl(String(value))} alt="" className="h-16 w-16 shrink-0 bg-ink-600 object-contain" /> : null}
                  <div className="min-w-0 flex-1 space-y-2">
                    <input id={id} className="input" value={String(value ?? '')} onChange={(e) => set(group, key, e.target.value)} placeholder="Image path or URL" />
                    <div className="flex gap-2">
                      <label className="btn-outline btn-sm cursor-pointer">
                        <Upload className="h-4 w-4" />
                        {uploading === `${group}.${key}` ? 'Uploading…' : 'Upload'}
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && upload(group, key, e.target.files[0])} />
                      </label>
                      {value ? (
                        <button type="button" onClick={() => set(group, key, '')} className="btn-outline btn-sm">
                          Clear
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : isLong ? (
                <textarea id={id} rows={3} className="input" value={String(value ?? '')} onChange={(e) => set(group, key, e.target.value)} />
              ) : (
                <input id={id} className="input" value={String(value ?? '')} onChange={(e) => set(group, key, e.target.value)} />
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn-primary btn-md">
          {saving ? 'Saving…' : 'Save settings'}
        </button>
      </div>
    </form>
  );
}
