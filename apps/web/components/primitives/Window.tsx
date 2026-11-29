import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type WindowProps = Omit<ComponentPropsWithoutRef<'section'>, 'title'> & {
  /** Path shown in the title bar, e.g. "~/projects/jh-eps.md". */
  path: string;
  /** Lights the first dot in accent — marks the focused/primary window. */
  active?: boolean;
  actions?: ReactNode;
  /** Remove body padding (e.g. when the body is a code block or table). */
  flush?: boolean;
  bodyClassName?: string;
};

/** Content panel with an OS-style title bar (docs/02-design.md §2.5). */
export function Window({
  path,
  active = false,
  actions,
  flush = false,
  className,
  bodyClassName,
  children,
  ...rest
}: WindowProps) {
  return (
    <section className={cn('rounded-window border border-line bg-surface-1', className)} {...rest}>
      <div className="flex h-9 items-center gap-3 border-b border-line px-4">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className={cn('size-1.5 rounded-full', active ? 'bg-accent' : 'bg-line-strong')} />
          <span className="size-1.5 rounded-full bg-line-strong" />
          <span className="size-1.5 rounded-full bg-line-strong" />
        </span>
        <span className="truncate font-mono text-mono-sm text-fg-muted">{path}</span>
        {actions ? <div className="ml-auto flex items-center gap-2">{actions}</div> : null}
      </div>
      <div className={cn(!flush && 'p-6 md:p-8', bodyClassName)}>{children}</div>
    </section>
  );
}
