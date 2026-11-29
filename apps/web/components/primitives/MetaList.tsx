import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type MetaItem = { label: string; value: ReactNode };

/** Two-column definition list: mono labels, body values. */
export function MetaList({ items, className }: { items: MetaItem[]; className?: string }) {
  return (
    <dl className={cn('grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2', className)}>
      {items.map(({ label, value }) => (
        <div key={label} className="contents">
          <dt className="pt-0.5 font-mono text-mono-xs tracking-[0.06em] text-fg-faint uppercase">
            {label}
          </dt>
          <dd className="text-small text-fg">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
