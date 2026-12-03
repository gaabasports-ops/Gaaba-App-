import { cn, mediaUrl } from '@/lib/format';

const SIZES = {
  sm: { box: 'h-8 w-8 text-xl', word: 'text-xl', sub: 'text-[9px]' },
  md: { box: 'h-10 w-10 text-2xl', word: 'text-2xl sm:text-3xl', sub: 'text-[10px]' },
  lg: { box: 'h-14 w-14 text-4xl', word: 'text-4xl sm:text-5xl', sub: 'text-xs' },
};

/** Gaaba Sport wordmark. Uses the uploaded logo when one is set in Site settings. */
export function Logo({
  logo,
  name,
  theme = 'dark',
  size = 'md',
  className,
}: {
  logo?: string;
  name: string;
  theme?: 'dark' | 'light';
  size?: keyof typeof SIZES;
  className?: string;
}) {
  if (logo) {
    return <img src={mediaUrl(logo)} alt={name} className={cn('h-10 w-auto object-contain', className)} />;
  }
  const words = name.trim().split(/\s+/);
  const main = words[0] || 'GAABA';
  const sub = words.slice(1).join(' ') || 'SPORT';
  const s = SIZES[size];
  const text = theme === 'dark' ? 'text-bone' : 'text-ink';

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span
        aria-hidden="true"
        className={cn('grid shrink-0 place-items-center bg-blood font-display font-extrabold leading-none text-white', s.box)}
      >
        {main.charAt(0).toUpperCase()}
      </span>
      <span className="flex flex-col leading-none">
        <span className={cn('font-display font-extrabold uppercase tracking-tight', s.word, text)}>{main}</span>
        <span className={cn('font-display font-bold uppercase tracking-[0.42em] text-blood', s.sub)}>{sub}</span>
      </span>
    </span>
  );
}
