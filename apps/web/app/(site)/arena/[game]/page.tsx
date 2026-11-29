import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MergeGame } from '@/components/arena/MergeGame';
import { SnakeGame } from '@/components/arena/SnakeGame';
import { StackGame } from '@/components/arena/StackGame';
import { Container } from '@/components/primitives';
import { findGame, gameHref, GAMES, type GameSlug } from '@/lib/arena/games';
import { cn } from '@/lib/cn';
import { pageMetadata } from '@/lib/seo';

export const dynamicParams = false;
export const generateStaticParams = () => GAMES.map((g) => ({ game: g.slug }));

const COMPONENTS: Record<GameSlug, () => React.ReactNode> = {
  snake: () => <SnakeGame />,
  stack: () => <StackGame />,
  merge: () => <MergeGame />,
};

async function resolve(params: PageProps<'/arena/[game]'>['params']) {
  const game = findGame((await params).game);
  if (!game) notFound();
  return game;
}

export async function generateMetadata({ params }: PageProps<'/arena/[game]'>): Promise<Metadata> {
  const game = await resolve(params);
  return pageMetadata({
    title: `${game.title} · Arena`,
    description: game.blurb,
    path: gameHref(game.slug),
  });
}

export default async function GamePage({ params }: PageProps<'/arena/[game]'>) {
  const game = await resolve(params);
  return (
    <Container className="flex max-w-5xl flex-col gap-6 pt-10">
      <nav aria-label="Games" className="flex flex-wrap items-center gap-2">
        <Link href="/arena" className="mr-2 font-mono text-mono-sm text-fg-muted hover:text-accent">
          ~/arena
        </Link>
        {GAMES.map((g) => (
          <Link
            key={g.slug}
            href={gameHref(g.slug)}
            aria-current={g.slug === game.slug ? 'page' : undefined}
            className={cn(
              'rounded-full border px-3 py-1 text-small',
              g.slug === game.slug
                ? 'border-accent text-fg'
                : 'border-line text-fg-muted hover:border-line-strong hover:text-fg',
            )}
          >
            {g.title}
          </Link>
        ))}
      </nav>
      <h1 className="sr-only">{game.title}</h1>
      {COMPONENTS[game.slug]()}
    </Container>
  );
}
