import type { ReactNode } from 'react';
import { cn } from '@/lib/format';

function inline(text: string, tone: 'dark' | 'light'): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith('**')) {
      nodes.push(
        <strong key={key++} className={tone === 'dark' ? 'font-semibold text-bone' : 'font-semibold text-ink'}>
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('*')) {
      nodes.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>,
      );
    } else {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (link && (link[2].startsWith('/') || /^https?:\/\//.test(link[2]))) {
        nodes.push(
          <a key={key++} href={link[2]} className="text-blood underline underline-offset-4" target={link[2].startsWith('/') ? undefined : '_blank'} rel="noreferrer">
            {link[1]}
          </a>,
        );
      } else {
        nodes.push(token);
      }
    }
    last = match.index + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

/**
 * Lightweight markdown renderer for blog posts, policies and bundle copy.
 * Supports ## / ### headings, - lists, 1. lists, > quotes, **bold**, *italic* and links.
 */
export function RichText({
  content,
  className,
  tone = 'dark',
}: {
  content: string;
  className?: string;
  tone?: 'dark' | 'light';
}) {
  const blocks = (content || '').split(/\n{2,}/).filter((b) => b.trim());
  const heading = tone === 'dark' ? 'text-bone' : 'text-ink';
  const quote = tone === 'dark' ? 'text-bone' : 'text-ink';

  return (
    <div className={cn('space-y-5', tone === 'dark' ? 'text-bone-200' : 'text-ink-300', className)}>
      {blocks.map((block, i) => {
        const lines = block.split('\n');
        const trimmed = lines.map((l) => l.trim());

        if (block.startsWith('### ')) {
          return (
            <h3 key={i} className={cn('pt-2 font-display text-xl font-bold uppercase tracking-tight', heading)}>
              {inline(block.slice(4), tone)}
            </h3>
          );
        }
        if (block.startsWith('## ')) {
          return (
            <h2 key={i} className={cn('pt-3 font-display text-2xl font-extrabold uppercase tracking-tight sm:text-3xl', heading)}>
              {inline(block.slice(3), tone)}
            </h2>
          );
        }
        if (trimmed.every((l) => l.startsWith('- '))) {
          return (
            <ul key={i} className="space-y-2.5">
              {trimmed.map((line, j) => (
                <li key={j} className="flex gap-3">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-blood" />
                  <span className="leading-relaxed">{inline(line.slice(2), tone)}</span>
                </li>
              ))}
            </ul>
          );
        }
        if (trimmed.every((l) => /^\d+\.\s/.test(l))) {
          return (
            <ol key={i} className="space-y-2.5">
              {trimmed.map((line, j) => (
                <li key={j} className="flex gap-3">
                  <span className="font-display text-sm font-bold text-blood">{String(j + 1).padStart(2, '0')}</span>
                  <span className="leading-relaxed">{inline(line.replace(/^\d+\.\s/, ''), tone)}</span>
                </li>
              ))}
            </ol>
          );
        }
        if (trimmed.every((l) => l.startsWith('> '))) {
          return (
            <blockquote key={i} className={cn('border-l-2 border-blood pl-5 font-display text-2xl font-bold uppercase leading-tight sm:text-3xl', quote)}>
              {inline(trimmed.map((l) => l.slice(2)).join(' '), tone)}
            </blockquote>
          );
        }
        return (
          <p key={i} className="leading-relaxed">
            {inline(block, tone)}
          </p>
        );
      })}
    </div>
  );
}
