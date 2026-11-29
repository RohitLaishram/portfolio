'use client';

import { ArrowDownToLine, ChevronDown, ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { findGame } from '@/lib/arena/games';
import { seeded } from '@/lib/arena/rng';
import { recordScore, useScores } from '@/lib/arena/scores';
import {
  gravityMs,
  hardDrop,
  initStack,
  landingY,
  pieceCells,
  previewCells,
  rotate,
  shift,
  softDrop,
  tick,
  type StackState,
} from '@/lib/arena/stack';
import { GameShell, PadButton } from './GameShell';
import {
  cell,
  readTokens,
  useAutoPause,
  useCanvas,
  useGameKeys,
  useGameState,
  useSwipe,
  useTicker,
  type Phase,
} from './hooks';

const game = findGame('stack')!;
const TOKENS = ['surface-2', 'line'] as const;

/** One colour per shape; tuned for the dark surface. */
export const KIND_COLORS = [
  '#9fd3c7',
  '#f2c94c',
  '#c792ea',
  '#b5f23d',
  '#ff6b6b',
  '#8ab4f8',
  '#f5a26b',
];

export function StackGame() {
  const [state, get, commit] = useGameState(() => initStack(seeded(1)));
  const [phase, setPhase] = useState<Phase>('ready');
  const [newBest, setNewBest] = useState(false);
  const best = useScores().stack ?? 0;
  const boardRef = useRef<HTMLDivElement>(null);

  const start = useCallback(() => {
    commit(initStack(Math.random));
    setNewBest(false);
    setPhase('playing');
  }, [commit]);

  /** Apply a move; ends the game if it locked the stack above the top. */
  const apply = useCallback(
    (fn: (s: StackState) => StackState) => {
      const next = fn(get());
      commit(next);
      if (next.over) {
        setNewBest(recordScore('stack', next.score));
        setPhase('over');
      }
    },
    [get, commit],
  );

  const act = useCallback(
    (fn: (s: StackState) => StackState) => {
      if (phase === 'playing') apply(fn);
      else if (phase === 'ready') start();
    },
    [phase, apply, start],
  );

  const moves = {
    left: () => act((s) => shift(s, -1)),
    right: () => act((s) => shift(s, 1)),
    rotate: () => act(rotate),
    down: () => act((s) => softDrop(s, Math.random)),
    drop: () => act((s) => hardDrop(s, Math.random)),
  };

  const pause = useCallback(() => setPhase((p) => (p === 'playing' ? 'paused' : p)), []);
  const togglePause = useCallback(
    () => setPhase((p) => (p === 'playing' ? 'paused' : p === 'paused' ? 'playing' : p)),
    [],
  );

  useTicker(() => apply((s) => tick(s, Math.random)), gravityMs(state.level), phase === 'playing');
  useAutoPause(phase === 'playing', pause);
  useSwipe(
    boardRef,
    (dir) => (dir === 'up' ? moves.rotate() : dir === 'down' ? moves.drop() : moves[dir]()),
    moves.rotate,
  );
  useGameKeys((e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === 'Escape' && phase === 'playing') {
      pause();
      return true;
    }
    if (key === 'p') {
      if (phase === 'ready' || phase === 'over') start();
      else togglePause();
      return true;
    }
    if (phase === 'paused')
      return ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(key);
    if (phase === 'over') {
      if (key === ' ') {
        start();
        return true;
      }
      return false;
    }
    const map: Record<string, () => void> = {
      ArrowLeft: moves.left,
      a: moves.left,
      ArrowRight: moves.right,
      d: moves.right,
      ArrowUp: moves.rotate,
      x: moves.rotate,
      w: moves.rotate,
      ArrowDown: moves.down,
      s: moves.down,
      ' ': moves.drop,
    };
    const fn = map[key];
    if (!fn) return false;
    // Holding a key auto-repeats moves, but never re-triggers rotate or hard drop.
    if (e.repeat && (fn === moves.rotate || fn === moves.drop)) return true;
    fn();
    return true;
  });

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) =>
      drawStack(ctx, w, h, state, phase !== 'ready'),
    [state, phase],
  );
  const canvasRef = useCanvas(draw);

  const announce =
    phase === 'over'
      ? `Game over. Score ${state.score}, ${state.lines} rows.${newBest ? ' New best.' : ''}`
      : phase === 'paused'
        ? 'Paused.'
        : phase === 'playing'
          ? `Level ${state.level}.`
          : '';

  const next = state.queue[0]!;

  return (
    <GameShell
      game={game}
      phase={phase}
      score={state.score}
      best={Math.max(best, state.score)}
      newBest={newBest}
      stats={[
        { label: 'level', value: state.level },
        { label: 'rows', value: state.lines },
      ]}
      extra={
        <div className="flex items-center gap-2" aria-label="Next piece" role="img">
          <span aria-hidden="true" className="font-mono text-mono-xs text-fg-faint">
            next
          </span>
          <span aria-hidden="true" className="grid grid-cols-4 grid-rows-2 gap-px">
            {Array.from({ length: 8 }, (_, i) => {
              const on = previewCells(next).some((c) => c.y * 4 + c.x === i);
              return (
                <span
                  key={i}
                  className="size-2.5 rounded-[2px]"
                  style={{ background: on ? KIND_COLORS[next] : 'transparent' }}
                />
              );
            })}
          </span>
        </div>
      }
      announce={announce}
      onStart={start}
      onTogglePause={togglePause}
      onRestart={start}
      boardClassName="aspect-[1/2] h-[max(18rem,min(640px,calc(100svh-26rem)))] lg:h-[max(22rem,min(640px,calc(100svh-17rem)))]"
      touch={
        <div className="mx-auto grid max-w-80 grid-cols-5 gap-2">
          <PadButton label="Move left" onClick={moves.left}>
            <ChevronLeft className="size-5" />
          </PadButton>
          <PadButton label="Rotate" onClick={moves.rotate}>
            <RotateCw className="size-5" />
          </PadButton>
          <PadButton label="Move right" onClick={moves.right}>
            <ChevronRight className="size-5" />
          </PadButton>
          <PadButton label="Soft drop" onClick={moves.down}>
            <ChevronDown className="size-5" />
          </PadButton>
          <PadButton label="Hard drop" onClick={moves.drop}>
            <ArrowDownToLine className="size-5" />
          </PadButton>
        </div>
      }
    >
      <div ref={boardRef} className="size-full touch-none">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Stack board, ${state.cols} columns by ${state.rows} rows. ${state.lines} rows cleared.`}
          className="block size-full rounded-card"
        />
      </div>
    </GameShell>
  );
}

function drawStack(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  s: StackState,
  showPiece: boolean,
) {
  const c = readTokens(TOKENS);
  const size = Math.min(w / s.cols, h / s.rows);
  ctx.fillStyle = c['surface-2'];
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = c.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 1; x < s.cols; x++) {
    ctx.moveTo(Math.round(x * size) + 0.5, 0);
    ctx.lineTo(Math.round(x * size) + 0.5, h);
  }
  for (let y = 1; y < s.rows; y++) {
    ctx.moveTo(0, Math.round(y * size) + 0.5);
    ctx.lineTo(w, Math.round(y * size) + 0.5);
  }
  ctx.globalAlpha = 0.5;
  ctx.stroke();
  ctx.globalAlpha = 1;

  s.board.forEach((v, i) => {
    if (!v) return;
    const color = s.over ? c.line : KIND_COLORS[v - 1]!;
    cell(ctx, (i % s.cols) * size, Math.floor(i / s.cols) * size, size, color);
  });

  if (!showPiece || s.over) return;
  const color = KIND_COLORS[s.piece.kind]!;

  // Ghost: where the piece will land.
  const ghostY = landingY(s);
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.45;
  for (const p of pieceCells({ ...s.piece, y: ghostY })) {
    if (p.y < 0) continue;
    ctx.beginPath();
    ctx.roundRect(p.x * size + 2.5, p.y * size + 2.5, size - 5, size - 5, 3);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  for (const p of pieceCells(s.piece)) if (p.y >= 0) cell(ctx, p.x * size, p.y * size, size, color);
}
