'use client';

import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { findGame } from '@/lib/arena/games';
import { initMerge, move, TARGET, toGrid, type MergeState } from '@/lib/arena/merge';
import { seeded, type Dir } from '@/lib/arena/rng';
import { recordScore, useScores } from '@/lib/arena/scores';
import { GameShell, PadButton } from './GameShell';
import { keyToDir, useGameKeys, useGameState, useSwipe } from './hooks';

const game = findGame('merge')!;

export function MergeGame() {
  // Fixed seed for the first board so server and client render the same thing.
  const [state, get, commit] = useGameState(() => initMerge(seeded(1)));
  const [newBest, setNewBest] = useState(false);
  const best = useScores().merge ?? 0;
  const boardRef = useRef<HTMLDivElement>(null);

  const slide = useCallback(
    (dir: Dir) => {
      const prev = get();
      const next = move(prev, dir, Math.random);
      if (next === prev) return;
      commit(next);
      if (next.score > prev.score && recordScore('merge', next.score)) setNewBest(true);
    },
    [get, commit],
  );

  const restart = useCallback(() => {
    commit(initMerge(Math.random));
    setNewBest(false);
  }, [commit]);

  useSwipe(boardRef, slide);
  useGameKeys((e) => {
    const dir = keyToDir(e.key);
    if (!dir) return false;
    if (!e.repeat) slide(dir);
    return true;
  });

  const grid = toGrid(state);
  const maxTile = Math.max(...state.tiles.map((t) => t.value));
  const announce = state.over
    ? `No moves left. Score ${state.score}.${newBest ? ' New best.' : ''}`
    : state.won
      ? `${TARGET} reached. Keep going.`
      : '';

  return (
    <GameShell
      game={game}
      phase={state.over ? 'over' : 'playing'}
      score={state.score}
      best={Math.max(best, state.score)}
      newBest={newBest}
      stats={[{ label: 'max', value: maxTile }]}
      extra={
        state.won ? (
          <span className="font-mono text-mono-xs text-accent">{TARGET} reached · keep going</span>
        ) : null
      }
      overTitle="No moves left"
      announce={announce}
      onStart={restart}
      onRestart={restart}
      boardClassName="w-full max-w-[max(16rem,min(440px,calc(100svh-18rem)))]"
      touch={
        <div className="mx-auto grid max-w-56 grid-cols-3 gap-2">
          <PadButton label="Slide up" className="col-start-2" onClick={() => slide('up')}>
            <ChevronUp className="size-5" />
          </PadButton>
          <PadButton label="Slide left" className="col-start-1" onClick={() => slide('left')}>
            <ChevronLeft className="size-5" />
          </PadButton>
          <PadButton label="Slide down" onClick={() => slide('down')}>
            <ChevronDown className="size-5" />
          </PadButton>
          <PadButton label="Slide right" onClick={() => slide('right')}>
            <ChevronRight className="size-5" />
          </PadButton>
        </div>
      }
    >
      <div
        ref={boardRef}
        role="img"
        aria-label={describe(grid)}
        data-testid="merge-board"
        className="relative aspect-square w-full touch-none rounded-card bg-surface-2 p-1.5"
      >
        <div className="relative size-full">
          {grid.flat().map((_, i) => (
            <div
              key={i}
              aria-hidden="true"
              className="absolute size-1/4 p-1.5"
              style={{
                transform: `translate(${(i % state.size) * 100}%, ${Math.floor(i / state.size) * 100}%)`,
              }}
            >
              <div className="size-full rounded-control bg-surface-3" />
            </div>
          ))}
          {state.tiles.map((t) => (
            <div
              key={t.id}
              aria-hidden="true"
              data-value={t.value}
              className="absolute size-1/4 p-1.5 transition-transform duration-100 ease-os"
              style={{ transform: `translate(${t.col * 100}%, ${t.row * 100}%)` }}
            >
              <TileFace tile={t} />
            </div>
          ))}
        </div>
      </div>
    </GameShell>
  );
}

function TileFace({ tile }: { tile: MergeState['tiles'][number] }) {
  // Accent strength grows with the tile's power of two; full accent at the target.
  const strength = Math.min(100, Math.round(12 + (Math.log2(tile.value) / Math.log2(TARGET)) * 88));
  const digits = String(tile.value).length;
  return (
    <div
      // Re-keyed on value so the merge pulse replays on every merge.
      key={tile.value}
      className={
        'grid size-full place-items-center rounded-control font-mono font-semibold tabular-nums ' +
        (tile.fresh ? 'animate-tile-pop' : tile.merged ? 'animate-tile-merge' : '')
      }
      style={{
        background: `color-mix(in oklab, var(--accent) ${strength}%, var(--surface-3))`,
        color: strength >= 55 ? 'var(--accent-ink)' : 'var(--fg)',
        fontSize:
          digits <= 2
            ? 'clamp(1.25rem, 6vw, 2rem)'
            : digits === 3
              ? 'clamp(1.1rem, 5vw, 1.6rem)'
              : 'clamp(0.9rem, 4vw, 1.25rem)',
      }}
    >
      {tile.value}
    </div>
  );
}

function describe(grid: number[][]): string {
  return (
    'Merge board. ' +
    grid
      .map((row, i) => `Row ${i + 1}: ${row.map((v) => (v ? String(v) : 'empty')).join(', ')}.`)
      .join(' ')
  );
}
