'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useToast } from '@/components/Providers';
import type { ColumnDef, ResourceAction, ResourceDef } from '@/lib/admin/resources';
import { formatDate, formatMoney, mediaUrl } from '@/lib/format';
import { AdminIcon } from './AdminIcons';
import { AdminModal } from './AdminShell';
import { ResourceForm } from './ResourceForm';

type Row = Record<string, unknown>;
type Option = { value: string | number; label: string };
type ListData = { items: Row[]; total: number; page: number; pageSize: number; pages: number };

export function ResourceManager({
  resource,
  initial,
  canWrite,
  canDelete,
  currency,
}: {
  resource: ResourceDef;
  initial: ListData;
  canWrite: boolean;
  canDelete: boolean;
  currency: string;
}) {
  const { push } = useToast();
  const [data, setData] = useState<ListData>(initial);
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [tick, setTick] = useState(0);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [options, setOptions] = useState<Record<string, Option[]>>({});

  const sources = useMemo(() => {
    const set = new Set<string>();
    for (const f of resource.fields) if (f.optionsFrom) set.add(f.optionsFrom);
    for (const f of resource.filters || []) if (f.optionsFrom) set.add(f.optionsFrom);
    return Array.from(set);
  }, [resource]);

  useEffect(() => {
    if (!sources.length) return;
    let cancelled = false;
    Promise.all(
      sources.map((source) =>
        fetch(`/api/admin/options/${source}`)
          .then((r) => r.json())
          .then((d) => [source, d.options || []] as const)
          .catch(() => [source, []] as const),
      ),
    ).then((entries) => {
      if (!cancelled) setOptions(Object.fromEntries(entries));
    });
    return () => {
      cancelled = true;
    };
  }, [sources]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (tick === 0 && page === 1 && !q && Object.values(filters).every((v) => !v)) return;
    let cancelled = false;
    setLoading(true);
    const sp = new URLSearchParams({ page: String(page), pageSize: '20' });
    if (q) sp.set('q', q);
    for (const [k, v] of Object.entries(filters)) if (v) sp.set(k, v);
    fetch(`/api/admin/${resource.key}?${sp.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && d.items) setData(d);
      })
      .catch(() => push('Could not load records.', 'error'))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, page, q, filters, resource.key]);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  const columns: ColumnDef[] = useMemo(() => {
    if (resource.columns?.length) return resource.columns;
    const cols = resource.fields.filter((f) => f.inList).map((f) => ({ key: f.name, label: f.label, render: f.render }));
    if (resource.key === 'products') return [{ key: 'images', label: 'Photo', render: 'image' }, ...cols];
    return cols;
  }, [resource]);

  function renderCell(row: Row, col: ColumnDef) {
    const value = row[col.key];
    if (col.key === 'category_id' && row.category_name) return <span className="text-bone-300">{String(row.category_name)}</span>;
    switch (col.render) {
      case 'image': {
        let src: unknown = value;
        if (typeof src === 'string' && src.startsWith('[')) {
          try {
            src = JSON.parse(src)[0];
          } catch {
            src = '';
          }
        }
        if (Array.isArray(src)) src = src[0];
        return src ? <img src={mediaUrl(String(src))} alt="" className="h-10 w-10 bg-ink-600 object-cover" /> : <span className="text-bone-500">—</span>;
      }
      case 'price':
        return <span className="font-semibold text-bone">{formatMoney(Number(value) || 0, currency)}</span>;
      case 'badge':
        return value ? (
          <span className="border border-ink-500 px-2 py-0.5 font-display text-xs font-bold uppercase tracking-wider text-bone">{String(value)}</span>
        ) : (
          <span className="text-bone-500">—</span>
        );
      case 'boolean':
        return (
          <span className={`inline-block h-2.5 w-2.5 ${value ? 'bg-blood' : 'bg-ink-500'}`} title={value ? 'Yes' : 'No'} aria-label={value ? 'Yes' : 'No'} />
        );
      case 'date':
        return value ? <span className="text-bone-400">{formatDate(String(value))}</span> : <span className="text-bone-500">—</span>;
      case 'number':
        return <span className="text-bone">{String(value ?? 0)}</span>;
      case 'rating':
        return <span className="text-bone">{String(value ?? 0)}/5</span>;
      case 'link':
        return value ? (
          <a href={String(value)} target="_blank" rel="noopener noreferrer" className="text-bone underline hover:text-blood">
            Open
          </a>
        ) : (
          <span className="text-bone-500">—</span>
        );
      default:
        return <span className="line-clamp-2 max-w-xs text-bone-300">{value === null || value === undefined || value === '' ? '—' : String(value)}</span>;
    }
  }

  async function runAction(action: ResourceAction, id?: number) {
    if (action.confirm && !window.confirm(action.confirm)) return;
    setBusy(true);
    try {
      const res = await fetch(action.endpoint.replace('{id}', String(id ?? '')), { method: action.method });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        push(body.error || 'Action failed.', 'error');
      } else {
        push(`${action.label} complete.`);
        reload();
      }
    } catch {
      push('Network error. Please try again.', 'error');
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: Row) {
    if (!window.confirm(`Delete this ${resource.singular.toLowerCase()}? This cannot be undone.`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/${resource.key}/${row.id}`, { method: 'DELETE' });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) push(body.error || 'Could not delete.', 'error');
      else {
        push(`${resource.singular} deleted.`);
        reload();
      }
    } catch {
      push('Network error. Please try again.', 'error');
    } finally {
      setBusy(false);
    }
  }

  async function saved(item: Row) {
    setFormOpen(false);
    setEditing(null);
    if (resource.key === 'catalogs' && item.source === 'generated') {
      try {
        const res = await fetch(`/api/admin/catalogs/${item.id}/regenerate`, { method: 'POST' });
        if (res.ok) push('Saved and rebuilt the catalog PDF.');
        else push('Saved, but the PDF could not be rebuilt. Use “Regenerate PDF”.', 'error');
      } catch {
        push('Saved, but the PDF could not be rebuilt.', 'error');
      }
    } else {
      push(`${resource.singular} saved.`);
    }
    reload();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">{resource.group}</p>
          <h1 className="display-lg mt-1 text-bone">{resource.title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-bone-400">{resource.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(resource.headerActions || []).map((action) => (
            <button key={action.key} type="button" disabled={busy || !canWrite} onClick={() => runAction(action)} className="btn-outline btn-sm">
              <AdminIcon name={action.icon} />
              {action.label}
            </button>
          ))}
          {resource.allowCreate !== false && canWrite && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="btn-primary btn-sm"
            >
              <Plus className="h-4 w-4" />
              New {resource.singular}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {resource.searchColumns?.length ? (
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-bone-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${resource.title.toLowerCase()}…`}
              className="input pl-10"
            />
          </div>
        ) : (
          <div className="flex-1" />
        )}
        {(resource.filters || []).map((filter) => {
          const opts: Option[] = filter.optionsFrom ? options[filter.optionsFrom] || [] : filter.options || [];
          return (
            <select
              key={filter.name}
              value={filters[filter.name] || ''}
              onChange={(e) => {
                setFilters((prev) => ({ ...prev, [filter.name]: e.target.value }));
                setPage(1);
              }}
              className="input sm:w-48"
              aria-label={filter.label}
            >
              <option value="">{filter.label}: All</option>
              {filter.boolean ? (
                <>
                  <option value="1">{filter.label}: Yes</option>
                  <option value="0">{filter.label}: No</option>
                </>
              ) : (
                opts.map((o) => (
                  <option key={String(o.value)} value={String(o.value)}>
                    {o.label}
                  </option>
                ))
              )}
            </select>
          );
        })}
      </div>

      <div className="border border-ink-600 bg-ink-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink-600 font-display text-xs uppercase tracking-wider text-bone-500">
                {columns.map((col) => (
                  <th key={col.key} className="whitespace-nowrap px-4 py-3">
                    {col.label}
                  </th>
                ))}
                <th className="whitespace-nowrap px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-ink-600 ${loading ? 'opacity-50' : ''}`}>
              {data.items.length === 0 && (
                <tr>
                  <td colSpan={columns.length + 1} className="px-4 py-10 text-center text-bone-500">
                    No records found.
                  </td>
                </tr>
              )}
              {data.items.map((row) => (
                <tr key={String(row.id)} className="hover:bg-ink-700/50">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 align-middle">
                      {col.key === 'title' && resource.key === 'catalogs' && row.file_path ? (
                        <div>
                          <span className="font-semibold text-bone">{String(row.title)}</span>
                          <a
                            href={`/api/catalogs/${row.id}/download?download=1`}
                            className="mt-1 inline-flex items-center gap-1 text-xs text-bone-400 hover:text-blood"
                          >
                            <Download className="h-3 w-3" />
                            Download current PDF
                          </a>
                        </div>
                      ) : (
                        renderCell(row, col)
                      )}
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      {(resource.rowActions || []).map((action) => (
                        <button
                          key={action.key}
                          type="button"
                          disabled={busy || !canWrite}
                          onClick={() => runAction(action, Number(row.id))}
                          title={action.label}
                          aria-label={action.label}
                          className="grid h-9 w-9 place-items-center border border-ink-500 text-bone-300 hover:border-bone hover:text-bone disabled:opacity-40"
                        >
                          <AdminIcon name={action.icon} />
                        </button>
                      ))}
                      {resource.allowEdit !== false && canWrite && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(row);
                            setFormOpen(true);
                          }}
                          title="Edit"
                          aria-label="Edit"
                          className="grid h-9 w-9 place-items-center border border-ink-500 text-bone-300 hover:border-bone hover:text-bone"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      )}
                      {resource.allowDelete !== false && canDelete && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => remove(row)}
                          title="Delete"
                          aria-label="Delete"
                          className="grid h-9 w-9 place-items-center border border-ink-500 text-bone-300 hover:border-blood hover:text-blood disabled:opacity-40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-ink-600 px-4 py-3 text-sm text-bone-400">
          <span>
            {data.total} record{data.total === 1 ? '' : 's'} · page {data.page} of {data.pages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
              className="grid h-9 w-9 place-items-center border border-ink-500 text-bone hover:border-bone disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={page >= data.pages}
              onClick={() => setPage((p) => p + 1)}
              aria-label="Next page"
              className="grid h-9 w-9 place-items-center border border-ink-500 text-bone hover:border-bone disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {formOpen && (
        <AdminModal title={editing?.id ? `Edit ${resource.singular}` : `New ${resource.singular}`} onClose={() => setFormOpen(false)}>
          <ResourceForm
            key={String(editing?.id ?? 'new')}
            resource={resource}
            row={editing}
            options={options}
            onClose={() => setFormOpen(false)}
            onSaved={saved}
          />
        </AdminModal>
      )}
    </div>
  );
}
