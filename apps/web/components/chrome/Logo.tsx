import Link from 'next/link';

export function Logo() {
  return (
    <Link href="/" className="group inline-flex items-center gap-1 font-mono text-mono-sm text-fg">
      <span aria-hidden="true" className="h-4 w-[3px] animate-blink bg-accent" />
      <span>
        rohit<span className="text-fg-faint">@</span>dev-os
      </span>
      <span className="sr-only"> — home</span>
    </Link>
  );
}
