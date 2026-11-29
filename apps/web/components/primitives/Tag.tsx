import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/lib/cn';

type TagProps = ComponentPropsWithoutRef<'span'> & { variant?: 'default' | 'accent' };

export function Tag({ variant = 'default', className, ...rest }: TagProps) {
  return (
    <span
      className={cn(
        'inline-flex h-[22px] items-center rounded-control border px-2 font-mono text-mono-xs whitespace-nowrap',
        variant === 'accent'
          ? 'border-transparent bg-accent-soft text-accent'
          : 'border-line text-fg-muted',
        className,
      )}
      {...rest}
    />
  );
}

/** Shows up to `max` tags and a "+n" overflow tag. */
export function TagList({
  items,
  max = 4,
  className,
}: {
  items: string[];
  max?: number;
  className?: string;
}) {
  const shown = items.slice(0, max);
  const hidden = items.length - shown.length;
  return (
    <ul className={cn('flex flex-wrap gap-1.5', className)} aria-label="Technologies">
      {shown.map((item) => (
        <li key={item}>
          <Tag>{item}</Tag>
        </li>
      ))}
      {hidden > 0 ? (
        <li>
          <Tag title={items.slice(max).join(', ')}>
            +{hidden}
            <span className="sr-only"> more: {items.slice(max).join(', ')}</span>
          </Tag>
        </li>
      ) : null}
    </ul>
  );
}
