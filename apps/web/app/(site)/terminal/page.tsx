import { Terminal } from '@/components/terminal/Terminal';
import { Container, Window } from '@/components/primitives';
import { buildOsIndex } from '@/lib/os/build-index';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Terminal',
  description:
    'Explore the portfolio from a terminal: help, about, experience, projects, skills, contact.',
  path: '/terminal',
});

export default async function TerminalPage() {
  const index = await buildOsIndex();
  return (
    <Container className="flex flex-col gap-4 pt-10">
      <h1 className="sr-only">Terminal</h1>
      <Window path="~/terminal" active flush aria-label="Terminal" className="overflow-hidden">
        <Terminal index={index} className="h-[min(70dvh,640px)]" />
      </Window>
      <p className="font-mono text-mono-xs text-fg-faint">
        Tip: press ` on any page to open the terminal as an overlay, or ⌘K to search.
      </p>
    </Container>
  );
}
