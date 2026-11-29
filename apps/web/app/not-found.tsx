import type { Metadata } from 'next';
import { SiteChrome } from '@/components/chrome/SiteChrome';
import { ButtonLink, Container, Window } from '@/components/primitives';

export const metadata: Metadata = { title: 'Not found' };

export default function NotFound() {
  return (
    <SiteChrome>
      <Container className="pt-12">
        <Window path="~/404" aria-labelledby="nf-title" className="mx-auto max-w-2xl">
          <p className="font-mono text-mono-sm text-fg-muted">
            <span className="text-accent">rohit@dev-os</span>:~$ cd{' '}
            <span className="text-fg">this-page</span>
          </p>
          <p className="mt-1 font-mono text-mono-sm text-danger">
            bash: cd: No such file or directory
          </p>
          <h1 id="nf-title" className="mt-6 text-h1 font-semibold">
            This page doesn’t exist.
          </h1>
          <p className="mt-3 text-fg-muted">It may have moved, or the link might be mistyped.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/">Home</ButtonLink>
            <ButtonLink href="/projects" variant="secondary">
              Projects
            </ButtonLink>
          </div>
        </Window>
      </Container>
    </SiteChrome>
  );
}
