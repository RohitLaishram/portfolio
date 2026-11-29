import { randomInt, type Rng } from './rng';

/** The seven four-cell shapes, each in its own bounding box (1 = filled). */
const SHAPES: number[][][] = [
  [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  [
    [1, 1],
    [1, 1],
  ],
  [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
];

export const KINDS = SHAPES.length;

type Cell = { x: number; y: number };

/** Precomputed cells per kind and clockwise rotation: (x, y) → (n-1-y, x). */
const ROTATIONS: Cell[][][] = SHAPES.map((shape) => {
  const n = shape.length;
  let cells: Cell[] = [];
  shape.forEach((row, y) => row.forEach((v, x) => v && cells.push({ x, y })));
  const out: Cell[][] = [];
  for (let r = 0; r < 4; r++) {
    out.push(cells);
    cells = cells.map(({ x, y }) => ({ x: n - 1 - y, y: x }));
  }
  return out;
});

export type Piece = { kind: number; rot: number; x: number; y: number };

export type StackState = {
  cols: number;
  rows: number;
  /** Row-major; 0 = empty, otherwise kind + 1. */
  board: number[];
  piece: Piece;
  /** Upcoming kinds; the first is shown as "next". */
  queue: number[];
  score: number;
  lines: number;
  level: number;
  /** Rows cleared by the most recent lock (for UI feedback). */
  cleared: number;
  over: boolean;
};

export const LINE_POINTS = [0, 100, 300, 500, 800];

export function pieceCells(p: Piece): Cell[] {
  return ROTATIONS[p.kind]![p.rot]!.map((c) => ({ x: c.x + p.x, y: c.y + p.y }));
}

/** Cells of a kind in spawn orientation, normalised to the top-left (for the preview). */
export function previewCells(kind: number): Cell[] {
  const cells = ROTATIONS[kind]![0]!;
  const minX = Math.min(...cells.map((c) => c.x));
  const minY = Math.min(...cells.map((c) => c.y));
  return cells.map((c) => ({ x: c.x - minX, y: c.y - minY }));
}

/** Shuffled bag of all seven kinds: every kind appears once per seven pieces. */
function bag(rng: Rng): number[] {
  const kinds = Array.from({ length: KINDS }, (_, i) => i);
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = randomInt(rng, i + 1);
    [kinds[i], kinds[j]] = [kinds[j]!, kinds[i]!];
  }
  return kinds;
}

export function collides(s: Pick<StackState, 'cols' | 'rows' | 'board'>, p: Piece): boolean {
  return pieceCells(p).some(
    ({ x, y }) => x < 0 || x >= s.cols || y >= s.rows || (y >= 0 && s.board[y * s.cols + x] !== 0),
  );
}

function spawn(s: StackState, rng: Rng): StackState {
  let queue = s.queue.length <= KINDS ? [...s.queue, ...bag(rng)] : s.queue;
  const kind = queue[0]!;
  queue = queue.slice(1);
  const n = SHAPES[kind]!.length;
  const top = Math.min(...ROTATIONS[kind]![0]!.map((c) => c.y));
  const piece: Piece = { kind, rot: 0, x: Math.floor((s.cols - n) / 2), y: -top };
  return { ...s, piece, queue, over: collides(s, piece) };
}

export function initStack(rng: Rng, cols = 10, rows = 20): StackState {
  const empty: StackState = {
    cols,
    rows,
    board: Array<number>(cols * rows).fill(0),
    piece: { kind: 0, rot: 0, x: 0, y: 0 },
    queue: [],
    score: 0,
    lines: 0,
    level: 1,
    cleared: 0,
    over: false,
  };
  return spawn(empty, rng);
}

function tryPlace(s: StackState, piece: Piece): StackState | null {
  return collides(s, piece) ? null : { ...s, piece };
}

export function shift(s: StackState, dx: number): StackState {
  if (s.over) return s;
  return tryPlace(s, { ...s.piece, x: s.piece.x + dx }) ?? s;
}

/** Rotate clockwise, nudging sideways (then up) if the rotated piece doesn't fit. */
export function rotate(s: StackState): StackState {
  if (s.over) return s;
  const rot = (s.piece.rot + 1) % 4;
  for (const [dx, dy] of [
    [0, 0],
    [-1, 0],
    [1, 0],
    [-2, 0],
    [2, 0],
    [0, -1],
  ] as const) {
    const placed = tryPlace(s, { ...s.piece, rot, x: s.piece.x + dx, y: s.piece.y + dy });
    if (placed) return placed;
  }
  return s;
}

function lock(s: StackState, rng: Rng): StackState {
  const board = [...s.board];
  let above = false;
  for (const { x, y } of pieceCells(s.piece)) {
    if (y < 0) above = true;
    else board[y * s.cols + x] = s.piece.kind + 1;
  }
  if (above) return { ...s, board, over: true, cleared: 0 };

  const kept: number[][] = [];
  for (let y = 0; y < s.rows; y++) {
    const row = board.slice(y * s.cols, (y + 1) * s.cols);
    if (row.some((v) => v === 0)) kept.push(row);
  }
  const cleared = s.rows - kept.length;
  const fresh = Array.from({ length: cleared }, () => Array<number>(s.cols).fill(0));
  const lines = s.lines + cleared;
  return spawn(
    {
      ...s,
      board: [...fresh, ...kept].flat(),
      score: s.score + LINE_POINTS[cleared]! * s.level,
      lines,
      level: Math.floor(lines / 10) + 1,
      cleared,
    },
    rng,
  );
}

/** One gravity tick: fall a row, or lock in place if blocked. */
export function tick(s: StackState, rng: Rng): StackState {
  if (s.over) return s;
  return tryPlace(s, { ...s.piece, y: s.piece.y + 1 }) ?? lock(s, rng);
}

/** Player-driven fall: one point per row. */
export function softDrop(s: StackState, rng: Rng): StackState {
  if (s.over) return s;
  const down = tryPlace(s, { ...s.piece, y: s.piece.y + 1 });
  return down ? { ...down, score: down.score + 1 } : lock(s, rng);
}

/** Row the active piece would land on. */
export function landingY(s: StackState): number {
  let y = s.piece.y;
  while (!collides(s, { ...s.piece, y: y + 1 })) y++;
  return y;
}

/** Drop straight down and lock: two points per row. */
export function hardDrop(s: StackState, rng: Rng): StackState {
  if (s.over) return s;
  const y = landingY(s);
  return lock({ ...s, piece: { ...s.piece, y }, score: s.score + 2 * (y - s.piece.y) }, rng);
}

/** Milliseconds per gravity row for a level. */
export const gravityMs = (level: number) => Math.max(80, Math.round(800 * 0.85 ** (level - 1)));
