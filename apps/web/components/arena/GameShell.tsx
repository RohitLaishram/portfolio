'use client';

import { Pause, Play, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button, Window } from '@/components/primitives';
import type { Game } from '@/lib/arena/games';
import { cn } from '@/lib/cn';
import type { Phase } from './hooks';

type GameShellProps = {
  game: Game;
  phase: Phase;
  score: number;
  best: number;
  newBest: boolean;
  /** Extra stats after score and best, e.g. level and rows. */
  stats?: { label: string; value: number | string }[];
  /** Right side of the stats row, e.g. the next-piece preview. */
  extra?: ReactNode;
  overTitle?: string;
  /** Short status for screen readers (aria-live). */
  announce: string;
  onStart: () => void;
  onTogglePause?: () => void;
  onRestart: () => void;
  /** On-screen controls for touch devices. */
  touch?: ReactNode;
  /** Sizes the board wrapper (the overlay covers it). */
  boardClassName?: string;
  children: ReactNode;
};

/** Window frame, stats, start/pause/game-over overlay and control hints shared by all games. */
export function GameShell({
  game,
  phase,
  score,
  best,
  newBest,
  stats = [],
  extra,
  overTitle = 'Game over',
  announce,
  onStart,
  onTogglePause,
  onRestart,
  touch,
  boardClassName,
  children,
}: GameShellProps) {
  const paused = phase === 'paused';
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_240px]">
      <Window
        path={`~/arena/${game.slug}`}
        active
        flush
        bodyClassName="flex flex-col items-center gap-4 p-4 md:p-6"
        actions={
          <>
            {onTogglePause ? (
              <IconButton
                label={paused ? 'Resume' : 'Pause'}
                onClick={onTogglePause}
                disabled={phase !== 'playing' && !paused}
              >
                {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
              </IconButton>
            ) : null}
            <IconButton label="Restart" onClick={onRestart}>
              <RotateCcw className="size-4" />
            </IconButton>
          </>
        }
      >
        <div className="flex w-full items-center justify-between gap-4">
          <dl className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-mono-sm">
            {[{ label: 'score', value: score }, { label: 'best', value: best }, ...stats].map(
              (s) => (
                <div key={s.label} className="flex gap-2">
                  <dt className="text-fg-faint">{s.label}</dt>
                  <dd className="text-fg tabular-nums" data-testid={`stat-${s.label}`}>
                    {s.value}
                  </dd>
                </div>
              ),
            )}
          </dl>
          {extra}
        </div>

        <div className={cn('relative', boardClassName)}>
          {children}
          {phase !== 'playing' ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-card bg-bg/80 p-4 text-center backdrop-blur-[2px]">
              {phase === 'ready' ? (
                <>
                  <p className="text-h3 font-semibold">{game.title}</p>
                  <p className="text-small text-fg-muted">
                    Press Start, or any arrow key or swipe.
                  </p>
                  <Button onClick={onStart}>Start</Button>
                </>
              ) : paused ? (
                <>
                  <p className="text-h3 font-semibold">Paused</p>
                  <Button onClick={onTogglePause} autoFocus>
                    Resume
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-h3 font-semibold">{overTitle}</p>
                  <p className="font-mono text-mono-sm text-fg-muted">
                    score <span className="text-fg">{score}</span>
                    {newBest ? <span className="ml-2 text-accent">new best</span> : null}
                  </p>
                  <Button onClick={onRestart} autoFocus>
                    Play again
                  </Button>
                </>
              )}
            </div>
          ) : null}
        </div>

        {touch ? <div className="w-full pointer-fine:hidden">{touch}</div> : null}
      </Window>

      <aside className="flex flex-col gap-4 rounded-window border border-line bg-surface-1 p-5">
        <h2 className="font-mono text-mono-sm text-fg-muted">controls</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-small">
          {game.controls.map((c) => (
            <div key={c.action} className="contents">
              <dt className="font-mono text-mono-sm text-fg">{c.keys}</dt>
              <dd className="text-fg-muted">{c.action}</dd>
            </div>
          ))}
        </dl>
        <p className="text-small text-fg-faint">Best scores are stored in this browser only.</p>
      </aside>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

function IconButton({
  label,
  className,
  ...rest
}: { label: string } & React.ComponentPropsWithoutRef<'button'>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'grid size-7 place-items-center rounded-control text-fg-muted hover:bg-surface-2 hover:text-fg disabled:pointer-events-none disabled:opacity-40',
        className,
      )}
      {...rest}
    />
  );
}

/** Large touch button for on-screen game controls. */
export function PadButton({
  label,
  className,
  ...rest
}: { label: string } & React.ComponentPropsWithoutRef<'button'>) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        'grid h-12 place-items-center rounded-control border border-line bg-surface-2 text-fg select-none active:border-accent active:text-accent',
        className,
      )}
      {...rest}
    />
  );
}
