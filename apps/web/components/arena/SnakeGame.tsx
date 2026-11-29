'use client';

import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { findGame } from '@/lib/arena/games';
import { seeded, type Dir } from '@/lib/arena/rng';
import { recordScore, useScores } from '@/lib/arena/scores';
import { initSnake, step, tickMs, turn, type SnakeState } from '@/lib/arena/snake';
import { GameShell, PadButton } from './GameShell';
import {
  cell,
  keyToDir,
  readTokens,
  useAutoPause,
  useCanvas,
  useGameKeys,
  useGameState,
  useSwipe,
  useTicker,
  type Phase,
} from './hooks';

const game = findGame('snake')!;
const TOKENS = ['surface-2', 'line', 'accent', 'accent-hover', 'danger'] as const;

export function SnakeGame() {
  // Fixed seed for the first board so server and client render the same thing.
  const [state, get, commit] = useGameState(() => initSnake(seeded(1)));
  const [phase, setPhase] = useState<Phase>('ready');
  const [newBest, setNewBest] = useState(false);
  const best = useScores().snake ?? 0;
  const boardRef = useRef<HTMLDivElement>(null);

  const start = useCallback(() => {
    commit(initSnake(Math.random));
    setNewBest(false);
    setPhase('playing');
  }, [commit]);

  const advance = useCallback(() => {
    const next = step(get(), Math.random);
    commit(next);
    if (next.status !== 'playing') {
      setNewBest(recordScore('snake', next.score));
      setPhase('over');
    }
  }, [get, commit]);

  const steer = useCallback(
    (dir: Dir) => {
      if (phase === 'ready' || phase === 'over') start();
      else if (phase === 'playing') commit(turn(get(), dir));
    },
    [phase, start, get, commit],
  );

  const pause = useCallback(() => setPhase((p) => (p === 'playing' ? 'paused' : p)), []);
  const togglePause = useCallback(
    () => setPhase((p) => (p === 'playing' ? 'paused' : p === 'paused' ? 'playing' : p)),
    [],
  );

  useTicker(advance, tickMs(state.score), phase === 'playing');
  useAutoPause(phase === 'playing', pause);
  useSwipe(boardRef, steer);
  useGameKeys((e) => {
    const dir = keyToDir(e.key);
    if (dir) {
      if (phase !== 'paused') steer(dir);
      return true;
    }
    if (e.key === 'Escape' && phase === 'playing') {
      pause();
      return true;
    }
    if (e.key === ' ' || e.key.toLowerCase() === 'p') {
      if (phase === 'playing' || phase === 'paused') togglePause();
      else start();
      return true;
    }
    return false;
  });

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number) => drawSnake(ctx, w, state),
    [state],
  );
  const canvasRef = useCanvas(draw);

  const announce =
    phase === 'over'
      ? `${state.status === 'won' ? 'Board cleared' : 'Game over'}. Score ${state.score}.${newBest ? ' New best.' : ''}`
      : phase === 'paused'
        ? 'Paused.'
        : phase === 'playing'
          ? 'Playing.'
          : '';

  return (
    <GameShell
      game={game}
      phase={phase}
      score={state.score}
      best={Math.max(best, state.score)}
      newBest={newBest}
      stats={[{ label: 'length', value: state.snake.length }]}
      overTitle={state.status === 'won' ? 'Board cleared!' : 'Game over'}
      announce={announce}
      onStart={start}
      onTogglePause={togglePause}
      onRestart={start}
      boardClassName="w-full max-w-[max(16rem,min(480px,calc(100svh-26rem)))] lg:max-w-[max(16rem,min(480px,calc(100svh-18rem)))]"
      touch={
        <div className="mx-auto grid max-w-56 grid-cols-3 gap-2">
          <PadButton label="Up" className="col-start-2" onClick={() => steer('up')}>
            <ChevronUp className="size-5" />
          </PadButton>
          <PadButton label="Left" className="col-start-1" onClick={() => steer('left')}>
            <ChevronLeft className="size-5" />
          </PadButton>
          <PadButton label="Down" onClick={() => steer('down')}>
            <ChevronDown className="size-5" />
          </PadButton>
          <PadButton label="Right" onClick={() => steer('right')}>
            <ChevronRight className="size-5" />
          </PadButton>
        </div>
      }
    >
      <div ref={boardRef} className="touch-none">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Snake board, ${state.cols} by ${state.rows}. Snake length ${state.snake.length}.`}
          className="block aspect-square w-full rounded-card"
        />
      </div>
    </GameShell>
  );
}

function drawSnake(ctx: CanvasRenderingContext2D, w: number, s: SnakeState) {
  const c = readTokens(TOKENS);
  const size = w / s.cols;
  ctx.fillStyle = c['surface-2'];
  ctx.fillRect(0, 0, w, w);

  // Faint dot grid.
  ctx.fillStyle = c.line;
  for (let y = 0; y < s.rows; y++)
    for (let x = 0; x < s.cols; x++)
      ctx.fillRect(x * size + size / 2 - 1, y * size + size / 2 - 1, 2, 2);

  if (s.food) {
    ctx.fillStyle = c.danger;
    ctx.beginPath();
    ctx.arc((s.food.x + 0.5) * size, (s.food.y + 0.5) * size, size * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }

  s.snake.forEach((p, i) => {
    const color = i === 0 ? c['accent-hover'] : c.accent;
    ctx.globalAlpha = i === 0 ? 1 : Math.max(0.45, 1 - i / (s.snake.length + 8));
    cell(ctx, p.x * size, p.y * size, size, color);
  });
  ctx.globalAlpha = 1;

  if (s.status === 'over') {
    const head = s.snake[0]!;
    ctx.strokeStyle = c.danger;
    ctx.lineWidth = 2;
    ctx.strokeRect(head.x * size + 1, head.y * size + 1, size - 2, size - 2);
  }
}
