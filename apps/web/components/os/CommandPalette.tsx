'use client';

import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import type { OsIndex } from '@/lib/os/index-types';
import { buildPaletteItems, filterPalette, type PaletteItem } from '@/lib/os/palette';
import { loadOsIndex } from './os-index-client';
import { useModalDialog } from './useModalDialog';

const GROUPS = ['Apps', 'Projects', 'Actions'] as const;

/** ⌘K palette: ARIA combobox + grouped listbox inside a native modal dialog. */
export function CommandPalette({
  open,
  onClose,
  onOpenTerminal,
}: {
  open: boolean;
  onClose: () => void;
  onOpenTerminal: () => void;
}) {
  const router = useRouter();
  const ref = useModalDialog(open);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [index, setIndex] = useState<OsIndex | null>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => inputRef.current?.focus());
    if (!index)
      loadOsIndex()
        .then(setIndex)
        .catch(() => undefined);
  }, [open, index]);

  const results = useMemo(() => filterPalette(buildPaletteItems(index), query), [index, query]);
  const activeItem = results[Math.min(active, results.length - 1)];

  const choose = (item: PaletteItem) => {
    const a = item.action;
    if (a.kind === 'navigate') {
      onClose();
      router.push(a.href as Parameters<typeof router.push>[0]);
    } else if (a.kind === 'terminal') {
      onOpenTerminal();
    } else {
      navigator.clipboard.writeText(a.text).then(
        () => setStatus('Email copied to clipboard'),
        () => setStatus(`Copy failed. The address is ${a.text}`),
      );
    }
  };

  const optionId = (item: PaletteItem) => `${listId}-${item.id.replace(/[^a-z0-9-]/gi, '-')}`;

  return (
    <dialog
      ref={ref}
      aria-label="Command palette"
      onClose={() => {
        // Reset for the next open.
        setQuery('');
        setActive(0);
        setStatus('');
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="mx-auto mt-[12vh] w-[calc(100%-2rem)] max-w-[640px] rounded-window border border-line bg-surface-1 p-0 text-fg shadow-overlay backdrop:bg-black/60"
    >
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search aria-hidden="true" className="size-4 text-fg-faint" />
        <input
          ref={inputRef}
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeItem ? optionId(activeItem) : undefined}
          aria-label="Search apps, projects and actions"
          placeholder="Search apps, projects, actions…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((i) => (results.length ? (i + 1) % results.length : 0));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
            } else if (e.key === 'Enter' && activeItem) {
              e.preventDefault();
              choose(activeItem);
            }
          }}
          className="h-12 flex-1 bg-transparent text-body outline-none placeholder:text-fg-faint focus-visible:shadow-none"
        />
        <kbd className="rounded border border-line px-1.5 font-mono text-mono-xs text-fg-faint">
          esc
        </kbd>
      </div>

      <div
        id={listId}
        role="listbox"
        aria-label="Results"
        className="max-h-[50vh] overflow-y-auto p-2"
      >
        {results.length === 0 ? (
          <p className="px-3 py-6 text-center text-small text-fg-muted">
            No results for “{query}”.
          </p>
        ) : (
          GROUPS.map((group) => {
            const items = results.filter((r) => r.group === group);
            if (items.length === 0) return null;
            return (
              <div key={group} role="group" aria-labelledby={`${listId}-${group}`} className="mb-1">
                <p
                  id={`${listId}-${group}`}
                  className="px-3 pt-2 pb-1 font-mono text-mono-xs text-fg-faint uppercase"
                >
                  {group}
                </p>
                {items.map((item) => {
                  const selected = item === activeItem;
                  return (
                    <div
                      key={item.id}
                      id={optionId(item)}
                      role="option"
                      aria-selected={selected}
                      onMouseMove={() => setActive(results.indexOf(item))}
                      onClick={() => choose(item)}
                      className={cn(
                        'flex cursor-pointer items-center gap-3 rounded-control px-3 py-2',
                        selected ? 'bg-surface-3 text-fg' : 'text-fg-muted',
                      )}
                    >
                      <span className="text-small">{item.label}</span>
                      {item.hint ? (
                        <span className="ml-auto truncate font-mono text-mono-xs text-fg-faint">
                          {item.hint}
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            );
          })
        )}
      </div>
      <p role="status" className="sr-only">
        {status || `${results.length} results`}
      </p>
      {status ? (
        <p className="border-t border-line px-4 py-2 text-small text-accent">{status}</p>
      ) : null}
    </dialog>
  );
}
