'use client';

import Link from 'next/link';
import { Button } from '@/components/primitives';
import { gameHref, GAMES, type GameSlug } from '@/lib/arena/games';
import { resetScores, useScores } from '@/lib/arena/scores';

/** Game cards with each game's local best score. Used on /arena and the home page. */
export function GameCards({ showReset = false }: { showReset?: boolean }) {
  const scores = useScores();
  const anyScore = Object.keys(scores).length > 0;

  return (
    <div className="flex flex-col gap-4">
      <ul className="grid gap-4 md:grid-cols-3">
        {GAMES.map((g) => (
          <li key={g.slug}>
            <Link
              href={gameHref(g.slug)}
              className="group flex h-full flex-col rounded-window border border-line bg-surface-1 p-5 transition-colors duration-[120ms] hover:border-line-strong hover:bg-surface-2"
            >
              <Preview slug={g.slug} />
              <span className="mt-5 flex items-baseline justify-between gap-3">
                <span className="text-h3 font-semibold group-hover:text-accent">{g.title}</span>
                <span className="font-mono text-mono-xs text-fg-muted">
                  best <span className="text-fg">{scores[g.slug] ?? '–'}</span>
                </span>
              </span>
              <span className="mt-2 text-small text-fg-muted">{g.blurb}</span>
              <span className="mt-4 font-mono text-mono-sm text-accent" aria-hidden="true">
                &gt; play
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {showReset && anyScore ? (
        <Button
          variant="ghost"
          className="self-end"
          onClick={() => {
            if (window.confirm('Reset all Arena best scores in this browser?')) resetScores();
          }}
        >
          Reset best scores
        </Button>
      ) : null}
    </div>
  );
}

const A = 'var(--accent)';
const DIM = 'var(--surface-3)';

/** Decorative mini board for each game. */
function Preview({ slug }: { slug: GameSlug }) {
  return (
    <svg
      viewBox="0 0 160 96"
      aria-hidden="true"
      className="w-full rounded-card border border-line bg-surface-2"
    >
      {slug === 'snake' ? <SnakePreview /> : slug === 'stack' ? <StackPreview /> : <MergePreview />}
    </svg>
  );
}

function SnakePreview() {
  const body = [
    [5, 2],
    [6, 2],
    [7, 2],
    [8, 2],
    [8, 3],
    [8, 4],
    [9, 4],
    [10, 4],
    [11, 4],
  ];
  return (
    <>
      {Array.from({ length: 13 * 7 }, (_, i) => (
        <circle
          key={i}
          cx={14 + (i % 13) * 11}
          cy={15 + Math.floor(i / 13) * 11}
          r="0.9"
          fill={DIM}
        />
      ))}
      {body.map(([x, y], i) => (
        <rect
          key={i}
          x={9.5 + x! * 11}
          y={10.5 + y! * 11}
          width="9"
          height="9"
          rx="2"
          fill={A}
          opacity={i === body.length - 1 ? 1 : 0.55 + i * 0.05}
        />
      ))}
      <circle cx={14 + 3 * 11} cy={15 + 5 * 11} r="3.5" fill="var(--danger)" />
    </>
  );
}

function StackPreview() {
  const colors = ['#9fd3c7', '#f2c94c', '#c792ea', '#b5f23d', '#ff6b6b', '#8ab4f8', '#f5a26b'];
  // [x, y, colour] on a 10 × 7 grid, bottom rows filled.
  const cells: [number, number, number][] = [
    [4, 0, 2],
    [3, 1, 2],
    [4, 1, 2],
    [5, 1, 2],
    [0, 4, 0],
    [0, 5, 0],
    [0, 6, 0],
    [1, 6, 5],
    [1, 5, 5],
    [2, 6, 5],
    [3, 6, 5],
    [5, 6, 1],
    [6, 6, 1],
    [5, 5, 1],
    [6, 5, 1],
    [7, 6, 4],
    [8, 6, 4],
    [8, 5, 4],
    [9, 5, 4],
    [9, 6, 6],
    [7, 5, 6],
    [2, 5, 3],
    [3, 5, 3],
    [3, 4, 3],
    [9, 4, 6],
  ];
  return (
    <g transform="translate(25 6)">
      {cells.map(([x, y, c], i) => (
        <rect key={i} x={x * 11} y={y * 12} width="10" height="11" rx="2" fill={colors[c]} />
      ))}
    </g>
  );
}

function MergePreview() {
  const values = [
    [0, 2, 0, 0],
    [4, 0, 16, 2],
    [8, 64, 0, 4],
  ];
  return (
    <g transform="translate(26 7)">
      {values.flatMap((row, y) =>
        row.map((v, x) => {
          const strength = v ? Math.round((Math.log2(v) / 11) * 100) : 0;
          return (
            <g key={`${x}-${y}`} transform={`translate(${x * 28} ${y * 28})`}>
              <rect
                width="25"
                height="25"
                rx="4"
                fill={v ? `color-mix(in oklab, ${A} ${strength}%, ${DIM})` : DIM}
                opacity={v ? 1 : 0.6}
              />
              {v ? (
                <text
                  x="12.5"
                  y="17"
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                  fontWeight="600"
                  fill="var(--fg)"
                >
                  {v}
                </text>
              ) : null}
            </g>
          );
        }),
      )}
    </g>
  );
}
