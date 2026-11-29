import { randomInt, type Dir, type Rng } from './rng';

export type Tile = {
  /** Stable id so the UI can animate a tile sliding to its new cell. */
  id: number;
  value: number;
  row: number;
  col: number;
  /** Created by a merge on the last move. */
  merged: boolean;
  /** Spawned on the last move. */
  fresh: boolean;
};

export type MergeState = {
  size: number;
  tiles: Tile[];
  score: number;
  nextId: number;
  /** Reached the target at least once; play continues. */
  won: boolean;
  over: boolean;
};

export const TARGET = 2048;

function spawn(s: MergeState, rng: Rng): MergeState {
  const taken = new Set(s.tiles.map((t) => t.row * s.size + t.col));
  const free: number[] = [];
  for (let i = 0; i < s.size * s.size; i++) if (!taken.has(i)) free.push(i);
  if (free.length === 0) return s;
  const cell = free[randomInt(rng, free.length)]!;
  const tile: Tile = {
    id: s.nextId,
    value: rng() < 0.9 ? 2 : 4,
    row: Math.floor(cell / s.size),
    col: cell % s.size,
    merged: false,
    fresh: true,
  };
  return { ...s, tiles: [...s.tiles, tile], nextId: s.nextId + 1 };
}

export function initMerge(rng: Rng, size = 4): MergeState {
  const empty: MergeState = { size, tiles: [], score: 0, nextId: 1, won: false, over: false };
  return spawn(spawn(empty, rng), rng);
}

/** Whether any slide would change the board. */
export function canMove(s: MergeState): boolean {
  if (s.tiles.length < s.size * s.size) return true;
  const at = new Map(s.tiles.map((t) => [t.row * s.size + t.col, t.value]));
  for (const t of s.tiles) {
    if (t.col + 1 < s.size && at.get(t.row * s.size + t.col + 1) === t.value) return true;
    if (t.row + 1 < s.size && at.get((t.row + 1) * s.size + t.col) === t.value) return true;
  }
  return false;
}

/**
 * Slide every tile toward `dir`; equal neighbours merge once per move.
 * Returns the same object when nothing moved, so callers can skip the spawn.
 */
export function slide(s: MergeState, dir: Dir): MergeState {
  if (s.over) return s;
  const n = s.size;
  const vertical = dir === 'up' || dir === 'down';
  const towardEnd = dir === 'right' || dir === 'down';
  let score = s.score;
  let moved = false;
  const out: Tile[] = [];

  for (let line = 0; line < n; line++) {
    // Tiles in this row/column, ordered from the edge they slide toward.
    const tiles = s.tiles
      .filter((t) => (vertical ? t.col : t.row) === line)
      .sort((a, b) => {
        const pa = vertical ? a.row : a.col;
        const pb = vertical ? b.row : b.col;
        return towardEnd ? pb - pa : pa - pb;
      });

    let slot = 0;
    for (let i = 0; i < tiles.length; i++) {
      const t = tiles[i]!;
      const next = tiles[i + 1];
      const pos = towardEnd ? n - 1 - slot : slot;
      const placed = vertical ? { row: pos, col: line } : { row: line, col: pos };
      if (next && next.value === t.value) {
        const value = t.value * 2;
        score += value;
        moved = true;
        out.push({ ...t, ...placed, value, merged: true, fresh: false });
        i++;
      } else {
        if (placed.row !== t.row || placed.col !== t.col) moved = true;
        out.push({ ...t, ...placed, merged: false, fresh: false });
      }
      slot++;
    }
  }

  if (!moved) return s;
  return { ...s, tiles: out, score, won: s.won || out.some((t) => t.value >= TARGET) };
}

/** One player move: slide, then spawn a tile and check for game over. */
export function move(s: MergeState, dir: Dir, rng: Rng): MergeState {
  const slid = slide(s, dir);
  if (slid === s) return s;
  const next = spawn(slid, rng);
  return { ...next, over: !canMove(next) };
}

/** Board as rows of values (0 = empty), for tests and screen-reader text. */
export function toGrid(s: MergeState): number[][] {
  const grid = Array.from({ length: s.size }, () => Array<number>(s.size).fill(0));
  for (const t of s.tiles) grid[t.row]![t.col] = t.value;
  return grid;
}

/** Build a state from rows of values (tests). */
export function fromGrid(grid: number[][]): MergeState {
  const tiles: Tile[] = [];
  let id = 1;
  grid.forEach((r, row) =>
    r.forEach((value, col) => {
      if (value) tiles.push({ id: id++, value, row, col, merged: false, fresh: false });
    }),
  );
  return { size: grid.length, tiles, score: 0, nextId: id, won: false, over: false };
}
