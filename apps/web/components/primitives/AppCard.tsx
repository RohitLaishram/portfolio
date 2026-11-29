import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/cn';
import { TagList } from './Tag';

type AppCardProps = {
  href: string;
  /** Category label above the title, e.g. "AI tooling". */
  eyebrow: string;
  /** Period or other meta, e.g. "2026–now". */
  meta?: string;
  title: string;
  summary: string;
  tags?: string[];
  cta?: string;
  headingLevel?: 'h2' | 'h3';
  className?: string;
};

/** Whole-card link for projects and apps (docs/02-design.md §2.5). */
export function AppCard({
  href,
  eyebrow,
  meta,
  title,
  summary,
  tags = [],
  cta = 'Read case study',
  headingLevel: Heading = 'h3',
  className,
}: AppCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        'group flex h-full flex-col gap-4 rounded-card border border-line bg-surface-1 p-6',
        'transition-colors duration-[120ms] ease-os hover:border-line-strong hover:bg-surface-2',
        'focus-visible:rounded-card',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-4 font-mono text-mono-xs tracking-[0.06em] text-fg-faint uppercase">
        <span>{eyebrow}</span>
        {meta ? <span>{meta}</span> : null}
      </div>
      <div className="flex flex-col gap-2">
        <Heading className="text-h3 font-semibold text-fg">{title}</Heading>
        <p className="line-clamp-2 text-small text-fg-muted">{summary}</p>
      </div>
      {tags.length > 0 ? <TagList items={tags} /> : null}
      <span className="mt-auto inline-flex items-center gap-1.5 text-small text-fg-muted group-hover:text-accent">
        {cta}
        <ArrowRight
          aria-hidden="true"
          className="size-4 transition-transform duration-[120ms] ease-os group-hover:translate-x-0.5"
        />
      </span>
    </Link>
  );
}
