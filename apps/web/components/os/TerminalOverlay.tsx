'use client';

import { Maximize2, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Terminal } from '@/components/terminal/Terminal';
import type { OsIndex } from '@/lib/os/index-types';
import { loadOsIndex } from './os-index-client';
import { useModalDialog } from './useModalDialog';

/** Bottom drawer (50vh desktop, full screen on mobile). Esc closes. */
export function TerminalOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useModalDialog(open);
  const [index, setIndex] = useState<OsIndex | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!open || index) return;
    loadOsIndex()
      .then(setIndex)
      .catch(() => setError(true));
  }, [open, index]);

  return (
    <dialog
      ref={ref}
      aria-label="Terminal"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-0 mt-auto h-dvh max-h-none w-full max-w-none border-t border-line bg-surface-1 p-0 text-fg shadow-overlay backdrop:bg-black/50 md:h-[50vh] md:rounded-t-window"
    >
      <div className="flex h-full flex-col">
        <div className="flex h-9 shrink-0 items-center gap-3 border-b border-line px-4">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="size-1.5 rounded-full bg-accent" />
            <span className="size-1.5 rounded-full bg-line-strong" />
            <span className="size-1.5 rounded-full bg-line-strong" />
          </span>
          <span className="font-mono text-mono-sm text-fg-muted">~/terminal</span>
          <span className="hidden font-mono text-mono-xs text-fg-faint sm:inline">
            esc to close
          </span>
          <div className="ml-auto flex items-center gap-1">
            <Link
              href="/terminal"
              onClick={onClose}
              className="inline-flex size-8 items-center justify-center text-fg-muted hover:text-fg"
            >
              <Maximize2 aria-hidden="true" className="size-4" />
              <span className="sr-only">Open full-page terminal</span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex size-8 items-center justify-center text-fg-muted hover:text-fg"
            >
              <X aria-hidden="true" className="size-4" />
              <span className="sr-only">Close terminal</span>
            </button>
          </div>
        </div>
        {index ? (
          <Terminal index={index} onClose={onClose} className="flex-1" />
        ) : (
          <p className="p-4 font-mono text-mono-sm text-fg-muted" role="status">
            {error
              ? 'Could not load the terminal. Check your connection and try again.'
              : 'booting…'}
          </p>
        )}
      </div>
    </dialog>
  );
}
