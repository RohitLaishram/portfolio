import type { ArchitectureDiagram as Diagram, DiagramNodeKind } from '@dev-os/shared';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { Fragment } from 'react';
import { cn } from '@/lib/cn';

const kindStyles: Record<DiagramNodeKind, string> = {
  CORE: 'border-line-strong bg-surface-2',
  DATA: 'border-line-strong bg-surface-2',
  ACTOR: 'border-line bg-transparent',
  EXTERNAL: 'border-dashed border-line-strong bg-transparent',
  LEGACY: 'border-dashed border-line bg-transparent text-fg-faint',
};

const kindLabel: Record<DiagramNodeKind, string | null> = {
  CORE: null,
  DATA: 'data',
  ACTOR: 'user',
  EXTERNAL: 'external',
  LEGACY: 'legacy',
};

/**
 * Generalized architecture diagram rendered as HTML (not an image): it reflows
 * vertically on mobile and reads as a structured list for screen readers.
 */
export function ArchitectureDiagram({ diagram }: { diagram: Diagram }) {
  return (
    <figure className="flex flex-col gap-4">
      <ol
        aria-label="Architecture, in order of request flow"
        className="flex flex-col items-stretch gap-2 md:flex-row md:items-center"
      >
        {diagram.columns.map((col, i) => (
          <Fragment key={col.label}>
            {i > 0 ? (
              <li aria-hidden="true" className="flex justify-center text-fg-faint md:px-1">
                <ArrowDown className="size-4 md:hidden" />
                <ArrowRight className="hidden size-4 md:block" />
              </li>
            ) : null}
            <li className="flex min-w-0 flex-1 flex-col gap-2">
              <p className="font-mono text-mono-xs tracking-[0.06em] text-fg-faint uppercase">
                {col.label}
              </p>
              <ul className="flex flex-col gap-2">
                {col.nodes.map((node) => (
                  <li
                    key={node.label}
                    className={cn('rounded-control border px-3 py-2', kindStyles[node.kind])}
                  >
                    <span
                      className={cn(
                        'block text-small font-medium',
                        node.kind === 'LEGACY' && 'line-through decoration-fg-faint/60',
                      )}
                    >
                      {node.label}
                      {kindLabel[node.kind] ? (
                        <span className="sr-only"> ({kindLabel[node.kind]})</span>
                      ) : null}
                    </span>
                    {node.note ? (
                      <span className="block font-mono text-mono-xs text-fg-muted">
                        {node.note}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </li>
          </Fragment>
        ))}
      </ol>
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-mono-xs text-fg-faint">
        <span>{diagram.caption}</span>
        <span aria-hidden="true" className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-4 rounded-[3px] border border-dashed border-line-strong" />
          external
        </span>
        <span aria-hidden="true" className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-4 rounded-[3px] border border-dashed border-line" />
          <span className="line-through">legacy</span>
        </span>
      </figcaption>
    </figure>
  );
}
