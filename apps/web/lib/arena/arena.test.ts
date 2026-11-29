import { describe, expect, it } from 'vitest';
import { canMove, fromGrid, initMerge, move, slide, TARGET, toGrid } from './merge';
import { seeded } from './rng';
import { parseScores } from './scores';
import { initSnake, placeFood, step, tickMs, turn, type SnakeState } from './snake';
import {
  collides,
  gravityMs,
  hardDrop,
  initStack,
  KINDS,
  landingY,
  LINE_POINTS,
  pieceCells,
  rotate,
  shift,
  softDrop,
  tick,
  type StackState,
} from './stack';

const rng = seeded(42);

describe('snake', () => {
  const at = (overrides: Partial<SnakeState>): SnakeState => ({
    ...initSnake(seeded(1), 6, 6),
    ...overrides,
  });

  it('starts as three cells heading right, with food off the body', () => {
    const s = initSnake(seeded(7));
    expect(s.snake).toHaveLength(3);
    expect(s.dir).toBe('right');
    expect(s.snake.some((p) => p.x === s.food!.x && p.y === s.food!.y)).toBe(false);
  });

  it('moves one cell per step without growing', () => {
    const s = at({
      snake: [
        { x: 2, y: 2 },
        { x: 1, y: 2 },
      ],
      food: { x: 5, y: 5 },
    });
    const n = step(s, rng);
    expect(n.snake).toEqual([
      { x: 3, y: 2 },
      { x: 2, y: 2 },
    ]);
  });

  it('ignores reversing and repeated turns; buffers distinct ones', () => {
    const s = at({});
    expect(turn(s, 'left')).toBe(s);
    expect(turn(s, 'right')).toBe(s);
    const q = turn(turn(s, 'up'), 'left');
    expect(q.queue).toEqual(['up', 'left']);
    expect(turn(q, 'right')).toBe(q); // opposite of the last queued turn
  });

  it('eats, grows, scores and respawns food', () => {
    const s = at({
      snake: [
        { x: 2, y: 2 },
        { x: 1, y: 2 },
      ],
      food: { x: 3, y: 2 },
    });
    const n = step(s, rng);
    expect(n.snake).toHaveLength(3);
    expect(n.score).toBe(1);
    expect(n.food).not.toEqual({ x: 3, y: 2 });
  });

  it('dies on walls and on its own body, but may follow its tail', () => {
    expect(step(at({ snake: [{ x: 5, y: 0 }], food: null }), rng).status).toBe('over');
    const loop = [
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 3, y: 3 },
      { x: 3, y: 2 },
    ];
    // Heading right into (3,2), which is the tail and moves away this tick.
    expect(step(at({ snake: loop, dir: 'right', food: null }), rng).status).toBe('playing');
    const body = [...loop, { x: 4, y: 2 }];
    expect(step(at({ snake: body, dir: 'right', food: null }), rng).status).toBe('over');
  });

  it('wins when the board fills', () => {
    const s = at({
      cols: 3,
      rows: 1,
      snake: [
        { x: 1, y: 0 },
        { x: 0, y: 0 },
      ],
      food: { x: 2, y: 0 },
    });
    expect(step(s, rng).status).toBe('won');
    expect(placeFood([{ x: 0, y: 0 }], 1, 1, rng)).toBeNull();
  });

  it('speeds up but never below the cap', () => {
    expect(tickMs(0)).toBeGreaterThan(tickMs(10));
    expect(tickMs(1000)).toBe(65);
  });
});

describe('merge', () => {
  it('starts with two tiles', () => {
    expect(initMerge(seeded(3)).tiles).toHaveLength(2);
  });

  it.each([
    ['left', [[4, 4, 0, 0]], [2, 2, 2, 2]],
    ['left', [[4, 2, 0, 0]], [2, 2, 2, 0]],
    ['right', [[0, 0, 4, 4]], [2, 2, 2, 2]],
    ['left', [[8, 0, 0, 0]], [4, 4, 0, 0]],
    ['left', [[2, 4, 0, 0]], [0, 2, 0, 4]],
  ] as const)('%s merges each tile at most once: %j', (dir, expected, row) => {
    const s = fromGrid([[...row], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
    expect(toGrid(slide(s, dir)).slice(0, 1)).toEqual(expected);
  });

  it('slides columns and adds merged values to the score', () => {
    const s = fromGrid([
      [2, 0, 0, 0],
      [2, 0, 0, 0],
      [4, 0, 0, 0],
      [4, 0, 0, 0],
    ]);
    const n = slide(s, 'down');
    expect(toGrid(n).map((r) => r[0])).toEqual([0, 0, 4, 8]);
    expect(n.score).toBe(12);
    expect(n.tiles.filter((t) => t.merged)).toHaveLength(2);
  });

  it('a move that changes nothing returns the same state and spawns nothing', () => {
    const s = fromGrid([
      [2, 0, 0, 0],
      [4, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]);
    expect(move(s, 'left', rng)).toBe(s);
    expect(move(s, 'right', rng).tiles).toHaveLength(3);
  });

  it('flags the target and game over', () => {
    const near = fromGrid([
      [TARGET / 2, TARGET / 2, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]);
    expect(slide(near, 'left').won).toBe(true);

    const stuck = fromGrid([
      [2, 4, 2, 4],
      [4, 2, 4, 2],
      [2, 4, 2, 4],
      [4, 2, 4, 2],
    ]);
    expect(canMove(stuck)).toBe(false);
    expect(
      canMove(
        fromGrid([
          [2, 2],
          [4, 8],
        ]),
      ),
    ).toBe(true);
    expect(
      canMove(
        fromGrid([
          [2, 4],
          [2, 8],
        ]),
      ),
    ).toBe(true);
  });

  it('keeps tile ids stable so slides can animate', () => {
    const s = fromGrid([
      [0, 0, 0, 2],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]);
    const n = slide(s, 'left');
    expect(n.tiles[0]).toMatchObject({ id: s.tiles[0]!.id, col: 0 });
  });
});

describe('stack', () => {
  const empty = (s: StackState) => s.board.every((v) => v === 0);

  it('spawns a piece at the top of an empty board with a queue', () => {
    const s = initStack(seeded(5));
    expect(empty(s)).toBe(true);
    expect(s.queue.length).toBeGreaterThanOrEqual(KINDS - 1);
    expect(Math.min(...pieceCells(s.piece).map((c) => c.y))).toBe(0);
    expect(collides(s, s.piece)).toBe(false);
  });

  it('every seven pieces contain each shape once', () => {
    const s = initStack(seeded(9));
    const first = [s.piece.kind, ...s.queue.slice(0, KINDS - 1)];
    expect([...first].sort()).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it('shifts within the walls only', () => {
    let s = initStack(seeded(2));
    for (let i = 0; i < 20; i++) s = shift(s, -1);
    expect(Math.min(...pieceCells(s.piece).map((c) => c.x))).toBe(0);
    for (let i = 0; i < 20; i++) s = shift(s, 1);
    expect(Math.max(...pieceCells(s.piece).map((c) => c.x))).toBe(s.cols - 1);
  });

  it('rotates four times back to the start, kicking off walls', () => {
    const s = initStack(seeded(4));
    let r = s;
    for (let i = 0; i < 4; i++) r = rotate(r);
    expect(pieceCells(r.piece)).toEqual(pieceCells(s.piece));

    // A long bar pushed against the wall still rotates (it is nudged inward).
    let bar: StackState = { ...s, piece: { kind: 0, rot: 1, x: 0, y: 5 } };
    for (let i = 0; i < 5; i++) bar = shift(bar, -1);
    const turned = rotate(bar);
    expect(turned.piece.rot).toBe(2);
    expect(collides(turned, turned.piece)).toBe(false);
  });

  it('soft drop scores a point per row; hard drop two and locks', () => {
    const s = initStack(seeded(6));
    expect(softDrop(s, rng).score).toBe(1);
    const rows = landingY(s) - s.piece.y;
    const dropped = hardDrop(s, rng);
    expect(dropped.score).toBe(rows * 2);
    expect(dropped.board.filter((v) => v !== 0)).toHaveLength(4);
  });

  it('clears full rows, scores by level and keeps the rest', () => {
    const s = initStack(seeded(8));
    const board = [...s.board];
    // Fill the bottom row except the four rightmost cells, plus one marker above.
    for (let x = 0; x < s.cols - 4; x++) board[(s.rows - 1) * s.cols + x] = 3;
    board[(s.rows - 2) * s.cols] = 5;
    const bar: StackState = { ...s, board, level: 2, piece: { kind: 0, rot: 0, x: 6, y: 0 } };
    const n = hardDrop(bar, rng);
    expect(n.cleared).toBe(1);
    expect(n.lines).toBe(1);
    expect(n.score).toBe(2 * landingY(bar) + LINE_POINTS[1]! * 2);
    expect(n.board[(s.rows - 1) * s.cols]).toBe(5); // marker fell into the cleared row
  });

  it('gravity falls, then locks and spawns the next piece', () => {
    const s = initStack(seeded(10));
    expect(tick(s, rng).piece.y).toBe(s.piece.y + 1);
    const grounded = { ...s, piece: { ...s.piece, y: landingY(s) } };
    const locked = tick(grounded, rng);
    expect(locked.piece.kind).toBe(s.queue[0]);
  });

  it('ends when a new piece cannot spawn', () => {
    const s = initStack(seeded(11));
    const full = { ...s, board: s.board.map((_, i) => (i < s.cols * 2 ? 1 : 0)) };
    expect(hardDrop({ ...full, piece: { ...s.piece, y: -2 } }, rng).over).toBe(true);
  });

  it('level speeds gravity up to a floor', () => {
    expect(gravityMs(1)).toBe(800);
    expect(gravityMs(5)).toBeLessThan(gravityMs(4));
    expect(gravityMs(99)).toBe(80);
  });
});

describe('scores', () => {
  it('parses only known games with positive numbers', () => {
    expect(parseScores(null)).toEqual({});
    expect(parseScores('not json')).toEqual({});
    expect(parseScores('[1]')).toEqual({});
    expect(parseScores('{"snake":12.7,"stack":-1,"merge":"9","other":5}')).toEqual({ snake: 12 });
  });
});
