'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';
import type { OsIndex } from '@/lib/os/index-types';
import { complete, execute } from '@/lib/terminal/commands';
import type { Line, Segment } from '@/lib/terminal/types';

type Entry = { id: number; input?: string; lines: Line[] };

const TONES: Record<NonNullable<Segment['tone']>, string> = {
  accent: 'text-accent',
  muted: 'text-fg-muted',
  faint: 'text-fg-faint',
  error: 'text-danger',
  warning: 'text-warning',
};

const welcome = (index: OsIndex): Entry => ({
  id: 0,
  lines: [
    [{ text: `${index.profile.name} · ${index.profile.role}`, tone: 'accent' }],
    [{ text: index.profile.headline, tone: 'muted' }],
    [
      { text: 'Type ' },
      { text: 'help', command: 'help', tone: 'accent' },
      { text: ' to get started.' },
    ],
  ],
});

const CHIPS = ['help', 'about', 'projects', 'skills', 'contact'];

type TerminalProps = {
  index: OsIndex;
  /** Overlay mode: called by `exit`, Esc handling lives in the dialog. */
  onClose?: () => void;
  autoFocus?: boolean;
  className?: string;
};

function Prompt() {
  return (
    <span aria-hidden="true" className="shrink-0 select-none">
      <span className="text-accent">rohit@dev-os</span>
      <span className="text-fg-faint">:</span>
      <span className="text-accent">~</span>
      <span className="text-fg-faint">$ </span>
    </span>
  );
}

export function Terminal({ index, onClose, autoFocus = true, className }: TerminalProps) {
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>(() => [welcome(index)]);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries]);

  const push = (entry: Omit<Entry, 'id'>) =>
    setEntries((prev) => [...prev, { ...entry, id: nextId.current++ }]);

  const run = (input: string) => {
    const trimmed = input.trim();
    setValue('');
    setCursor(null);
    if (trimmed) setHistory((h) => (h.at(-1) === trimmed ? h : [...h, trimmed]).slice(-50));
    const result = execute(trimmed, { index });
    if (result.clear) {
      setEntries([]);
    } else {
      push({ input, lines: result.lines ?? [] });
    }
    if (result.navigate) router.push(result.navigate as Parameters<typeof router.push>[0]);
    if (result.close) onClose?.();
    inputRef.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      run(value);
    } else if (e.key === 'Tab') {
      if (!value.trim()) return; // let Tab move focus when there is nothing to complete
      e.preventDefault();
      const { value: next, options } = complete(value, { index });
      setValue(next);
      if (options.length)
        push({ input: value, lines: [[{ text: options.join('  '), tone: 'muted' }]] });
    } else if (e.key === 'ArrowUp') {
      if (history.length === 0) return;
      e.preventDefault();
      const i = cursor === null ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(i);
      setValue(history[i] ?? '');
    } else if (e.key === 'ArrowDown') {
      if (cursor === null) return;
      e.preventDefault();
      const i = cursor + 1;
      if (i >= history.length) {
        setCursor(null);
        setValue('');
      } else {
        setCursor(i);
        setValue(history[i] ?? '');
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setEntries([]);
    }
  };

  const renderSegment = (s: Segment, i: number) => {
    const cls = cn(s.tone && TONES[s.tone]);
    if (s.command) {
      return (
        <button
          key={i}
          type="button"
          onClick={() => run(s.command!)}
          className={cn(
            cls,
            'underline decoration-dotted underline-offset-4 hover:text-accent-hover',
          )}
        >
          {s.text}
        </button>
      );
    }
    if (s.href) {
      const linkCls = cn(
        cls,
        'underline decoration-line-strong underline-offset-4 hover:text-accent',
      );
      if (s.external || s.href.startsWith('mailto:')) {
        return (
          <a
            key={i}
            href={s.href}
            className={linkCls}
            {...(s.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {s.text}
          </a>
        );
      }
      return (
        <Link
          key={i}
          href={s.href as Parameters<typeof Link>[0]['href']}
          className={linkCls}
          onClick={() => onClose?.()}
        >
          {s.text}
        </Link>
      );
    }
    return (
      <span key={i} className={cls}>
        {s.text}
      </span>
    );
  };

  return (
    <div
      className={cn(
        'flex min-h-0 flex-col font-mono text-[0.875rem] leading-[1.375rem]',
        className,
      )}
      onClick={(e) => {
        // Clicking empty space focuses the prompt, unless the user is selecting text.
        if (e.target === e.currentTarget && !window.getSelection()?.toString())
          inputRef.current?.focus();
      }}
    >
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-label="Terminal output"
        className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-2"
      >
        {entries.map((entry) => (
          <div key={entry.id} className="mb-2">
            {entry.input !== undefined ? (
              <p className="flex">
                <Prompt />
                <span className="break-all whitespace-pre-wrap">{entry.input}</span>
              </p>
            ) : null}
            {entry.lines.map((l, i) => (
              <p key={i} className="min-h-[1.375rem] break-words whitespace-pre-wrap">
                {l.map(renderSegment)}
              </p>
            ))}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 px-4 pb-2 md:hidden">
        {CHIPS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => run(c)}
            className="rounded-full border border-line px-3 py-1 text-mono-xs text-fg-muted hover:border-line-strong hover:text-fg"
          >
            {c}
          </button>
        ))}
      </div>

      <form
        className="flex items-center border-t border-line px-4 py-3"
        onSubmit={(e) => {
          e.preventDefault();
          run(value);
        }}
      >
        <Prompt />
        <label htmlFor="terminal-input" className="sr-only">
          Terminal command. Type help for a list of commands.
        </label>
        <input
          ref={inputRef}
          id="terminal-input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
          maxLength={200}
          className="min-w-0 flex-1 bg-transparent text-fg caret-accent outline-none focus-visible:shadow-none"
        />
      </form>
    </div>
  );
}
