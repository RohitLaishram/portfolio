'use client';

import {
  FolderGit2,
  House,
  LayoutGrid,
  SquareTerminal,
  Gamepad2,
  X,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { apps, isActivePath, moreLinks } from '@/lib/nav';

const dockItems: { href: string; label: string; icon: LucideIcon }[] = [
  { href: apps.home.href, label: 'Home', icon: House },
  { href: apps.projects.href, label: 'Projects', icon: FolderGit2 },
  { href: apps.arena.href, label: 'Arena', icon: Gamepad2 },
  { href: apps.terminal.href, label: 'Terminal', icon: SquareTerminal },
];

const itemClass =
  'flex flex-1 flex-col items-center justify-center gap-1 text-[11px] transition-colors duration-[120ms] ease-os focus-visible:rounded-card';

/** Mobile/tablet bottom navigation (< lg). */
export function Dock() {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const moreActive = moreLinks.some((l) => isActivePath(pathname, l.href));

  // Native <dialog> provides focus trapping, Esc-to-close and inert background.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <>
      <nav
        aria-label="Dock"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden print:hidden"
      >
        <ul className="mx-auto flex h-[var(--dock-height)] max-w-md items-stretch px-2">
          {dockItems.map(({ href, label, icon: Icon }) => {
            const active = isActivePath(pathname, href);
            return (
              <li key={href} className="flex flex-1">
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(itemClass, active ? 'text-accent' : 'text-fg-muted hover:text-fg')}
                >
                  <Icon aria-hidden="true" className="size-5" strokeWidth={1.5} />
                  {label}
                </Link>
              </li>
            );
          })}
          <li className="flex flex-1">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={() => setOpen(true)}
              className={cn(itemClass, moreActive ? 'text-accent' : 'text-fg-muted hover:text-fg')}
            >
              <LayoutGrid aria-hidden="true" className="size-5" strokeWidth={1.5} />
              More
            </button>
          </li>
        </ul>
      </nav>

      <dialog
        ref={dialogRef}
        aria-labelledby="more-apps-title"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false); // backdrop click
        }}
        className="m-0 mt-auto w-full max-w-none rounded-t-window border border-b-0 border-line bg-surface-1 p-0 text-fg shadow-overlay backdrop:bg-black/60 lg:hidden"
      >
        <div className="flex h-12 items-center justify-between border-b border-line px-4">
          <h2 id="more-apps-title" className="font-mono text-mono-sm text-fg-muted">
            ~/apps
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex size-9 items-center justify-center text-fg-muted hover:text-fg"
          >
            <X aria-hidden="true" className="size-5" />
            <span className="sr-only">Close</span>
          </button>
        </div>
        <ul className="grid grid-cols-2 gap-3 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {moreLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={isActivePath(pathname, link.href) ? 'page' : undefined}
                className="flex flex-col gap-0.5 rounded-card border border-line p-4 hover:border-line-strong hover:bg-surface-2 aria-[current=page]:border-accent"
              >
                <span className="text-body font-medium">{link.label}</span>
                <span className="font-mono text-mono-xs text-fg-faint">{link.app}</span>
              </Link>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
