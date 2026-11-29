import { highlight, type HighlightLanguage } from '@/lib/highlight';
import { cn } from '@/lib/cn';

type CodeBlockProps = {
  code: string;
  lang: HighlightLanguage;
  /** Optional filename/label rendered above the code. */
  title?: string;
  highlightLines?: number[];
  lineNumbers?: boolean;
  className?: string;
};

/**
 * Server component: highlighting happens at render time on the server.
 * The HTML comes from Shiki over author-controlled code (never visitor input).
 */
export async function CodeBlock({
  code,
  lang,
  title,
  highlightLines,
  lineNumbers = true,
  className,
}: CodeBlockProps) {
  const html = await highlight(code, { lang, highlightLines });
  const label = title ?? `${lang} code`;
  return (
    <figure
      className={cn(
        'code-block overflow-hidden rounded-card border border-line bg-surface-2',
        className,
      )}
      data-line-numbers={lineNumbers}
    >
      {title ? (
        <figcaption className="border-b border-line px-4 py-2 font-mono text-mono-xs text-fg-faint">
          {title}
        </figcaption>
      ) : null}
      {/* Focusable so keyboard users can scroll long lines. */}
      <div
        tabIndex={0}
        role="region"
        aria-label={label}
        className="focus-visible:rounded-none"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </figure>
  );
}
