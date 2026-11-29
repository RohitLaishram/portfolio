import { DELTA, OPPOSITE, randomInt, type Dir, type Rng } from './rng';

export type Point = { x: number; y: number };

export type SnakeState = {
  cols: number;
  rows: number;
  /** Head first. */
  snake: Point[];
  dir: Dir;
  /** Buffered turns so quick double-taps (e.g. up then left) both register. */
  queue: Dir[];
  food: Point | null;
  score: number;
  status: 'playing' | 'over' | 'won';
};

const MAX_QUEUE = 3;

export function initSnake(rng: Rng, cols = 20, rows = 20): SnakeState {
  const y = Math.floor(rows / 2);
  const x = Math.floor(cols / 3);
  const snake = [
    { x, y },
    { x: x - 1, y },
    { x: x - 2, y },
  ];
  return {
    cols,
    rows,
    snake,
    dir: 'right',
    queue: [],
    food: placeFood(snake, cols, rows, rng),
    score: 0,
    status: 'playing',
  };
}

/** A random empty cell, or null when the board is full. */
export function placeFood(snake: Point[], cols: number, rows: number, rng: Rng): Point | null {
  const taken = new Set(snake.map((p) => p.y * cols + p.x));
  const free: number[] = [];
  for (let i = 0; i < cols * rows; i++) if (!taken.has(i)) free.push(i);
  if (free.length === 0) return null;
  const i = free[randomInt(rng, free.length)]!;
  return { x: i % cols, y: Math.floor(i / cols) };
}

/** Queue a turn. Reversing into yourself or repeating the current heading is ignored. */
export function turn(s: SnakeState, dir: Dir): SnakeState {
  const last = s.queue.at(-1) ?? s.dir;
  if (s.status !== 'playing' || dir === last || dir === OPPOSITE[last]) return s;
  if (s.queue.length >= MAX_QUEUE) return s;
  return { ...s, queue: [...s.queue, dir] };
}

export function step(s: SnakeState, rng: Rng): SnakeState {
  if (s.status !== 'playing') return s;
  const [dir = s.dir, ...queue] = s.queue;
  const head = s.snake[0]!;
  const next = { x: head.x + DELTA[dir].x, y: head.y + DELTA[dir].y };

  if (next.x < 0 || next.y < 0 || next.x >= s.cols || next.y >= s.rows)
    return { ...s, dir, queue, status: 'over' };

  const eats = s.food !== null && next.x === s.food.x && next.y === s.food.y;
  // The tail moves away this tick unless we grow, so moving into it is allowed.
  const body = eats ? s.snake : s.snake.slice(0, -1);
  if (body.some((p) => p.x === next.x && p.y === next.y))
    return { ...s, dir, queue, status: 'over' };

  const snake = [next, ...body];
  if (!eats) return { ...s, snake, dir, queue };

  const food = placeFood(snake, s.cols, s.rows, rng);
  return { ...s, snake, dir, queue, food, score: s.score + 1, status: food ? 'playing' : 'won' };
}

/** Milliseconds per tick: starts relaxed, speeds up with each apple, capped. */
export const tickMs = (score: number) => Math.max(65, 150 - score * 3);
