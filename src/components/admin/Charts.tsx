'use client';

import { formatMoney } from '@/lib/format';

export function BarChart({
  series,
  valueKey,
  currency,
  label,
}: {
  series: { date: string; [key: string]: string | number }[];
  valueKey: string;
  currency?: string;
  label: string;
}) {
  const max = Math.max(1, ...series.map((s) => Number(s[valueKey]) || 0));
  return (
    <div>
      <div className="flex h-40 items-end gap-1">
        {series.map((point) => {
          const value = Number(point[valueKey]) || 0;
          const height = Math.max(value > 0 ? 4 : 1, Math.round((value / max) * 100));
          return (
            <div key={point.date} className="group relative flex h-full flex-1 items-end">
              <div
                className={`w-full transition-colors ${value > 0 ? 'bg-blood group-hover:bg-bone' : 'bg-ink-600'}`}
                style={{ height: `${height}%` }}
                title={`${point.date}: ${currency ? formatMoney(value, currency) : value}`}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between text-[11px] uppercase tracking-wider text-bone-500">
        <span>{series[0]?.date.slice(5)}</span>
        <span>{label}</span>
        <span>{series[series.length - 1]?.date.slice(5)}</span>
      </div>
    </div>
  );
}
