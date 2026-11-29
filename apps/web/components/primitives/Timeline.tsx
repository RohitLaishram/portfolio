import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type TimelineItem = {
  id: string;
  period: string;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Current entries get an accent node. */
  current?: boolean;
  children?: ReactNode;
};

export function Timeline({ items, className }: { items: TimelineItem[]; className?: string }) {
  return (
    <ol className={cn('relative', className)}>
      {items.map((item, i) => (
        <li
          key={item.id}
          className="relative grid gap-1 pb-8 pl-8 last:pb-0 md:grid-cols-[8rem_1fr] md:gap-6 md:pl-0"
        >
          {/* rule + node */}
          <span
            aria-hidden="true"
            className={cn(
              'absolute top-2 left-[4px] w-px bg-line md:left-[calc(8rem+0.75rem+4px)]',
              i === items.length - 1 ? 'h-0' : 'bottom-0',
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              'absolute top-1.5 left-0 size-[9px] rounded-full border md:left-[calc(8rem+0.75rem)]',
              item.current ? 'border-accent bg-accent' : 'border-line-strong bg-bg',
            )}
          />
          <span className="font-mono text-mono-sm text-fg-faint md:pt-px">
            {item.period}
            {item.current ? <span className="sr-only"> (current)</span> : null}
          </span>
          <div className="md:pl-8">
            <div className="text-body font-medium text-fg">{item.title}</div>
            {item.subtitle ? <div className="text-small text-fg-muted">{item.subtitle}</div> : null}
            {item.children ? <div className="mt-3">{item.children}</div> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
