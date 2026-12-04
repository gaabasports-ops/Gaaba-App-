'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from 'lucide-react';
import { useToast } from '@/components/Providers';
import type { FieldDef, FieldType, ResourceDef } from '@/lib/admin/resources';
import { cn, formatBytes, mediaUrl, slugify } from '@/lib/format';

type Values = Record<string, unknown>;
type Option = { value: string | number; label: string };

const TRUE_BY_DEFAULT = new Set(['is_active', 'is_published', 'is_approved']);

/** Field types rendered as a single control, so the label can point at it. */
const LABELLED_TYPES = new Set<FieldType>([
  'text',
  'textarea',
  'richtext',
  'number',
  'select',
  'date',
  'password',
  'email',
  'url',
  'slug',
  'tags',
  'image',
  'file',
]);

function asArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function defaults(resource: ResourceDef, row: Values | null): Values {
  const out: Values = {};
  for (const f of resource.fields) {
    const v = row ? row[f.name] : undefined;
    switch (f.type) {
      case 'boolean':
        out[f.name] = v === undefined ? TRUE_BY_DEFAULT.has(f.name) : Boolean(Number(v));
        break;
      case 'number':
        out[f.name] = v === null || v === undefined ? '' : v;
        break;
      case 'images':
      case 'tags':
      case 'colors':
      case 'specs':
      case 'bundleItems':
        out[f.name] = asArray(v);
        break;
      case 'select':
        out[f.name] = v ?? f.options?.[0]?.value ?? '';
        break;
      default:
        out[f.name] = v ?? '';
    }
  }
  return out;
}

async function uploadFile(file: File, kind: 'image' | 'pdf' | 'logo') {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('kind', kind);
  const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Upload failed');
  return data.path as string;
}

function TagsInput({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}) {
  const [text, setText] = useState(value.join(', '));
  return (
    <input
      id={id}
      className="input"
      value={text}
      placeholder={placeholder}
      onChange={(e) => {
        setText(e.target.value);
        onChange(
          e.target.value
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        );
      }}
    />
  );
}

export function ResourceForm({
  resource,
  row,
  options,
  onClose,
  onSaved,
}: {
  resource: ResourceDef;
  row: Values | null;
  options: Record<string, Option[]>;
  onClose: () => void;
  onSaved: (item: Values) => void;
}) {
  const { push } = useToast();
  const [values, setValues] = useState<Values>(() => defaults(resource, row));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');
  const [slugTouched, setSlugTouched] = useState(Boolean(row?.id));
  const slugField = resource.fields.find((f) => f.type === 'slug' && f.source);

  const set = (name: string, value: unknown) => {
    setValues((prev) => {
      const next = { ...prev, [name]: value };
      if (slugField && name === slugField.source && !slugTouched) {
        next[slugField.name] = slugify(String(value));
      }
      return next;
    });
    if (slugField && name === slugField.name) setSlugTouched(true);
  };

  const optionsFor = (f: FieldDef): Option[] => (f.optionsFrom ? options[f.optionsFrom] || [] : f.options || []);

  async function handleUpload(field: FieldDef, files: FileList | null) {
    if (!files || !files.length) return;
    setUploading(field.name);
    try {
      const kind = field.type === 'file' ? 'pdf' : field.name === 'logo' || field.name === 'logo_light' ? 'logo' : 'image';
      const paths: string[] = [];
      for (const file of Array.from(files)) paths.push(await uploadFile(file, kind));
      if (field.type === 'images') {
        set(field.name, [...(values[field.name] as string[]), ...paths]);
      } else {
        set(field.name, paths[0]);
      }
      push(`Uploaded ${paths.length} file${paths.length > 1 ? 's' : ''}.`);
    } catch (err) {
      push((err as Error).message, 'error');
    } finally {
      setUploading('');
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload: Values = {};
    for (const f of resource.fields) {
      const v = values[f.name];
      if (f.type === 'number') payload[f.name] = v === '' || v === null || v === undefined ? (f.required ? 0 : null) : Number(v);
      else if (f.type === 'select') payload[f.name] = v === '' ? null : v;
      else payload[f.name] = v;
    }
    const isEdit = Boolean(row?.id);
    try {
      const res = await fetch(isEdit ? `/api/admin/${resource.key}/${row?.id}` : `/api/admin/${resource.key}`, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        push(data.error || 'Could not save. Check the highlighted fields.', 'error');
        setSaving(false);
        return;
      }
      onSaved(data.item as Values);
    } catch {
      push('Network error. Please try again.', 'error');
      setSaving(false);
    }
  }

  function renderField(f: FieldDef) {
    const value = values[f.name];
    const disabled = f.readonly;
    const id = `f-${f.name}`;

    switch (f.type) {
      case 'boolean':
        return (
          <label className="flex cursor-pointer items-center gap-3 border border-ink-500 bg-ink px-4 py-3">
            <input type="checkbox" checked={Boolean(value)} onChange={(e) => set(f.name, e.target.checked)} className="h-4 w-4 accent-blood" />
            <span className="text-sm text-bone">{value ? 'Yes' : 'No'}</span>
          </label>
        );
      case 'number':
        return (
          <input
            id={id}
            type="number"
            className="input"
            value={value as string | number}
            min={f.min}
            max={f.max}
            step={f.step ?? 'any'}
            required={f.required}
            readOnly={disabled}
            onChange={(e) => set(f.name, e.target.value)}
          />
        );
      case 'select': {
        const opts = optionsFor(f);
        return (
          <select id={id} className="input" value={String(value ?? '')} onChange={(e) => set(f.name, e.target.value)} required={f.required}>
            {!f.required && <option value="">— None —</option>}
            {opts.map((o) => (
              <option key={String(o.value)} value={String(o.value)}>
                {o.label}
              </option>
            ))}
            {value !== '' && value !== null && value !== undefined && !opts.some((o) => String(o.value) === String(value)) && (
              <option value={String(value)}>{String(value)}</option>
            )}
          </select>
        );
      }
      case 'textarea':
      case 'richtext':
        return (
          <textarea
            id={id}
            className="input"
            rows={f.rows || (f.type === 'richtext' ? 14 : 4)}
            value={String(value ?? '')}
            required={f.required}
            readOnly={disabled}
            onChange={(e) => set(f.name, e.target.value)}
          />
        );
      case 'tags':
        return <TagsInput id={id} value={value as string[]} onChange={(next) => set(f.name, next)} placeholder={f.placeholder} />;
      case 'image':
        return (
          <div className="flex items-start gap-3">
            {value ? <img src={mediaUrl(String(value))} alt="" className="h-20 w-20 shrink-0 bg-ink-600 object-cover" /> : null}
            <div className="min-w-0 flex-1 space-y-2">
              <input id={id} className="input" value={String(value ?? '')} placeholder="Image path or URL" onChange={(e) => set(f.name, e.target.value)} />
              <div className="flex flex-wrap gap-2">
                <label className="btn-outline btn-sm cursor-pointer">
                  <Upload className="h-4 w-4" />
                  {uploading === f.name ? 'Uploading…' : 'Upload'}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(f, e.target.files)} />
                </label>
                {value ? (
                  <button type="button" onClick={() => set(f.name, '')} className="btn-outline btn-sm">
                    Clear
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        );
      case 'images': {
        const list = value as string[];
        const move = (i: number, dir: -1 | 1) => {
          const next = [...list];
          const j = i + dir;
          if (j < 0 || j >= next.length) return;
          [next[i], next[j]] = [next[j], next[i]];
          set(f.name, next);
        };
        return (
          <div className="space-y-2">
            {list.map((img, i) => (
              <div key={`${img}-${i}`} className="flex items-center gap-3 border border-ink-500 bg-ink p-2">
                <img src={mediaUrl(img)} alt="" className="h-14 w-14 shrink-0 bg-ink-600 object-cover" />
                <span className="min-w-0 flex-1 truncate text-xs text-bone-400">
                  {i === 0 ? 'Main image · ' : ''}
                  {img}
                </span>
                <button type="button" onClick={() => move(i, -1)} aria-label="Move up" className="text-bone-400 hover:text-bone">
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => move(i, 1)} aria-label="Move down" className="text-bone-400 hover:text-bone">
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => set(f.name, list.filter((_, idx) => idx !== i))}
                  aria-label="Remove"
                  className="text-bone-400 hover:text-blood"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <label className="btn-outline btn-sm cursor-pointer">
              <Upload className="h-4 w-4" />
              {uploading === f.name ? 'Uploading…' : 'Upload photos'}
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleUpload(f, e.target.files)} />
            </label>
          </div>
        );
      }
      case 'file':
        return (
          <div className="space-y-2">
            {row?.file_name ? (
              <p className="text-xs text-bone-400">
                Current file: <span className="text-bone">{String(row.file_name)}</span> ({formatBytes(Number(row.file_size))})
              </p>
            ) : null}
            <input id={id} className="input" value={String(value ?? '')} placeholder="Uploaded PDF path" onChange={(e) => set(f.name, e.target.value)} />
            <label className="btn-outline btn-sm cursor-pointer">
              <Upload className="h-4 w-4" />
              {uploading === f.name ? 'Uploading…' : 'Upload PDF'}
              <input type="file" accept="application/pdf" className="hidden" onChange={(e) => handleUpload(f, e.target.files)} />
            </label>
          </div>
        );
      case 'date':
        return <input id={id} type="date" className="input" value={String(value ?? '').slice(0, 10)} onChange={(e) => set(f.name, e.target.value)} />;
      case 'colors': {
        const list = value as { name: string; hex: string }[];
        return (
          <div className="space-y-2">
            {list.map((color, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(color.hex) ? color.hex : '#000000'}
                  onChange={(e) => {
                    const next = [...list];
                    next[i] = { ...next[i], hex: e.target.value };
                    set(f.name, next);
                  }}
                  className="h-10 w-12 cursor-pointer border border-ink-500 bg-ink"
                />
                <input
                  className="input"
                  value={color.name}
                  placeholder="Colour name"
                  onChange={(e) => {
                    const next = [...list];
                    next[i] = { ...next[i], name: e.target.value };
                    set(f.name, next);
                  }}
                />
                <input
                  className="input w-28"
                  value={color.hex}
                  placeholder="#000000"
                  onChange={(e) => {
                    const next = [...list];
                    next[i] = { ...next[i], hex: e.target.value };
                    set(f.name, next);
                  }}
                />
                <button type="button" onClick={() => set(f.name, list.filter((_, idx) => idx !== i))} className="text-bone-400 hover:text-blood">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button type="button" onClick={() => set(f.name, [...list, { name: '', hex: '#0A0A0B' }])} className="btn-outline btn-sm">
              <Plus className="h-4 w-4" />
              Add colour
            </button>
          </div>
        );
      }
      case 'specs': {
        const list = value as { label: string; value: string }[];
        return (
          <div className="space-y-2">
            {list.map((spec, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  className="input sm:w-1/3"
                  value={spec.label}
                  placeholder="Label"
                  onChange={(e) => {
                    const next = [...list];
                    next[i] = { ...next[i], label: e.target.value };
                    set(f.name, next);
                  }}
                />
                <input
                  className="input"
                  value={spec.value}
                  placeholder="Value"
                  onChange={(e) => {
                    const next = [...list];
                    next[i] = { ...next[i], value: e.target.value };
                    set(f.name, next);
                  }}
                />
                <button type="button" onClick={() => set(f.name, list.filter((_, idx) => idx !== i))} className="text-bone-400 hover:text-blood">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button type="button" onClick={() => set(f.name, [...list, { label: '', value: '' }])} className="btn-outline btn-sm">
              <Plus className="h-4 w-4" />
              Add row
            </button>
          </div>
        );
      }
      case 'bundleItems': {
        const list = value as { product_id: number; quantity: number }[];
        const opts = options.products || [];
        return (
          <div className="space-y-2">
            {list.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <select
                  className="input"
                  value={String(item.product_id)}
                  onChange={(e) => {
                    const next = [...list];
                    next[i] = { ...next[i], product_id: Number(e.target.value) };
                    set(f.name, next);
                  }}
                >
                  <option value="">— Select product —</option>
                  {opts.map((o) => (
                    <option key={String(o.value)} value={String(o.value)}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={99}
                  className="input w-24"
                  value={item.quantity}
                  onChange={(e) => {
                    const next = [...list];
                    next[i] = { ...next[i], quantity: Number(e.target.value) };
                    set(f.name, next);
                  }}
                />
                <button type="button" onClick={() => set(f.name, list.filter((_, idx) => idx !== i))} className="text-bone-400 hover:text-blood">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => set(f.name, [...list, { product_id: Number(opts[0]?.value || 0), quantity: 1 }])}
              className="btn-outline btn-sm"
            >
              <Plus className="h-4 w-4" />
              Add product
            </button>
          </div>
        );
      }
      case 'password':
        return (
          <input
            id={id}
            type="password"
            className="input"
            value={String(value ?? '')}
            autoComplete="new-password"
            placeholder="••••••••"
            onChange={(e) => set(f.name, e.target.value)}
          />
        );
      default:
        return (
          <input
            id={id}
            type={f.type === 'email' ? 'email' : f.type === 'url' ? 'text' : 'text'}
            className={cn('input', f.type === 'slug' && 'font-mono text-xs')}
            value={String(value ?? '')}
            required={f.required}
            readOnly={disabled}
            placeholder={f.placeholder}
            onChange={(e) => set(f.name, e.target.value)}
          />
        );
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        {resource.fields.map((f) => (
          <div
            key={f.name}
            className={cn(
              f.half ? 'sm:col-span-1' : 'sm:col-span-2',
              ['images', 'colors', 'specs', 'bundleItems', 'richtext', 'textarea', 'image', 'file'].includes(f.type) && 'sm:col-span-2',
            )}
          >
            <label htmlFor={LABELLED_TYPES.has(f.type) ? `f-${f.name}` : undefined} className="label">
              {f.label}
              {f.required && <span className="text-blood"> *</span>}
            </label>
            {renderField(f)}
            {f.help && <p className="mt-1 text-xs text-bone-500">{f.help}</p>}
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-ink-600 pt-5">
        <button type="button" onClick={onClose} className="btn-outline btn-md">
          Cancel
        </button>
        <button type="submit" disabled={saving || Boolean(uploading)} className="btn-primary btn-md">
          {saving ? 'Saving…' : row?.id ? 'Save changes' : `Create ${resource.singular}`}
        </button>
      </div>
    </form>
  );
}
