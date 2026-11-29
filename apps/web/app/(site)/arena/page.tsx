import { GameCards } from '@/components/arena/GameCards';
import { Container, PageHeader } from '@/components/primitives';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Arena',
  description:
    'Retro games built into the portfolio: Snake, Stack (falling blocks) and Merge (sliding tiles). Keyboard and touch, no sign-up.',
  path: '/arena',
});

export default function ArenaPage() {
  return (
    <Container className="flex flex-col gap-10 pt-12">
      <PageHeader
        path="~/arena"
        title="Arena"
        intro="Three small retro games, written from scratch in TypeScript: pure game logic with unit tests, drawn on canvas and the DOM. Play with the keyboard or by swiping."
      />
      <GameCards showReset />
    </Container>
  );
}
