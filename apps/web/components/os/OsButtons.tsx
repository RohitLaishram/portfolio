'use client';

import { Search } from 'lucide-react';
import { buttonClasses } from '@/components/primitives/Button';
import { cn } from '@/lib/cn';
import { useOs } from './OsProvider';

export function OpenTerminalButton({ className }: { className?: string }) {
  const { openTerminal } = useOs();
  return (
    <button
      type="button"
      onClick={openTerminal}
      className={buttonClasses({ variant: 'ghost', className })}
    >
      <span aria-hidden="true">&gt;</span>
      open terminal
      <kbd
        aria-hidden="true"
        className="ml-1 hidden rounded border border-line px-1.5 text-mono-xs text-fg-faint lg:inline"
      >
        `
      </kbd>
    </button>
  );
}

export function PaletteButton({ className }: { className?: string }) {
  const { openPalette } = useOs();
  return (
    <button
      type="button"
      onClick={openPalette}
      aria-keyshortcuts="Meta+K Control+K"
      className={cn(
        'inline-flex h-8 items-center gap-2 rounded-control border border-line px-2.5 text-small text-fg-muted transition-colors hover:border-line-strong hover:text-fg',
        className,
      )}
    >
      <Search aria-hidden="true" className="size-4" />
      <span className="sr-only">Search apps and projects</span>
      <kbd aria-hidden="true" className="hidden font-mono text-mono-xs sm:inline">
        ⌘K
      </kbd>
    </button>
  );
}
