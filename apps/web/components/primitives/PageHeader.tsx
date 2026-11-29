import type { ReactNode } from 'react';

type PageHeaderProps = {
  /** OS path eyebrow, e.g. "~/experience". */
  path: string;
  title: string;
  intro?: ReactNode;
  children?: ReactNode;
};

export function PageHeader({ path, title, intro, children }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-3">
      <p className="font-mono text-mono-sm text-fg-muted">{path}</p>
      <h1 className="text-h1 font-semibold text-balance md:text-h1-lg">{title}</h1>
      {intro ? <p className="max-w-[68ch] text-body-lg text-fg-muted">{intro}</p> : null}
      {children}
    </header>
  );
}
