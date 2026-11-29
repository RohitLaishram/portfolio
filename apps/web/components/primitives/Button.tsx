import Link from 'next/link';
import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'sm' | 'md';

const base =
  'inline-flex items-center justify-center gap-2 rounded-control font-medium transition-colors duration-[120ms] ease-os disabled:pointer-events-none disabled:opacity-50';

const variants: Record<Variant, string> = {
  primary: 'bg-accent text-accent-ink hover:bg-accent-hover',
  secondary: 'border border-line text-fg hover:border-line-strong hover:bg-surface-2',
  ghost: 'font-mono text-fg-muted hover:text-accent',
};

const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-small',
  md: 'h-10 px-4 text-small',
};

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(
    base,
    variants[variant],
    variant !== 'ghost' && sizes[size],
    variant === 'ghost' && 'h-10 text-mono-sm',
    className,
  );
}

type ButtonProps = ComponentPropsWithoutRef<'button'> & { variant?: Variant; size?: Size };

export function Button({ variant, size, className, type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={buttonClasses({ variant, size, className })} {...rest} />;
}

type ButtonLinkProps = ComponentPropsWithoutRef<typeof Link> & {
  variant?: Variant;
  size?: Size;
  /** Opens in a new tab with safe rel attributes. */
  external?: boolean;
};

export function ButtonLink({
  variant,
  size,
  className,
  external,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link
      className={buttonClasses({ variant, size, className })}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...rest}
    >
      {variant === 'ghost' ? <span aria-hidden="true">&gt;</span> : null}
      {children}
      {external ? (
        <>
          {' '}
          <span className="sr-only">(opens in a new tab)</span>
        </>
      ) : null}
    </Link>
  );
}
