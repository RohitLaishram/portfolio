import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

type SectionHeaderProps = {
  id: string;
  /** "01" */
  index: string;
  title: string;
  action?: { href: string; label: string };
};

/** Mono eyebrow heading used between Home sections: "01 / SELECTED WORK". */
export function SectionHeader({ id, index, title, action }: SectionHeaderProps) {
  return (
    <div className="mb-6 flex items-baseline justify-between gap-4">
      <h2 id={id} className="font-mono text-mono-sm tracking-[0.06em] text-fg-muted uppercase">
        <span className="text-fg-faint">{index} /</span> {title}
      </h2>
      {action ? (
        <Link
          href={action.href}
          className="inline-flex items-center gap-1 text-small text-fg-muted hover:text-accent"
        >
          {action.label}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      ) : null}
    </div>
  );
}
