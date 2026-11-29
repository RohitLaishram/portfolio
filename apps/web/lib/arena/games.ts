/** Arena game catalog. Shared by the hub, game pages, terminal and command palette. */

export type GameSlug = 'snake' | 'stack' | 'merge';

export type Game = {
  slug: GameSlug;
  title: string;
  blurb: string;
  /** Short control hints, desktop first. */
  controls: { keys: string; action: string }[];
};

export const GAMES: Game[] = [
  {
    slug: 'snake',
    title: 'Snake',
    blurb: 'Eat, grow and stay off the walls and your own tail. It speeds up as you go.',
    controls: [
      { keys: '← ↑ → ↓ / WASD', action: 'turn' },
      { keys: 'Space / P', action: 'pause' },
      { keys: 'Swipe', action: 'turn (touch)' },
    ],
  },
  {
    slug: 'stack',
    title: 'Stack',
    blurb: 'Fit falling blocks into full rows to clear them. Every ten rows the drop gets faster.',
    controls: [
      { keys: '← →', action: 'move' },
      { keys: '↑ / X', action: 'rotate' },
      { keys: '↓', action: 'soft drop' },
      { keys: 'Space', action: 'hard drop' },
      { keys: 'P', action: 'pause' },
    ],
  },
  {
    slug: 'merge',
    title: 'Merge',
    blurb: 'Slide the grid and combine equal tiles. Reach 2048, then see how far past it you get.',
    controls: [
      { keys: '← ↑ → ↓ / WASD', action: 'slide' },
      { keys: 'Swipe', action: 'slide (touch)' },
    ],
  },
];

export function findGame(slug: string): Game | undefined {
  return GAMES.find((g) => g.slug === slug);
}

export const gameHref = (slug: GameSlug) => `/arena/${slug}`;
