import { ButtonLink, Container, Window } from '@/components/primitives';

/** Temporary page for apps scheduled in a later phase. */
export function ComingSoon({
  path,
  title,
  description,
}: {
  path: string;
  title: string;
  description: string;
}) {
  return (
    <Container className="pt-12">
      <Window path={path} aria-labelledby="soon-title" className="mx-auto max-w-2xl">
        <p className="font-mono text-mono-sm text-fg-muted">
          <span className="text-accent">rohit@dev-os</span>:~$ build {path.replace('~/', '')}
        </p>
        <p className="mt-1 font-mono text-mono-sm text-warning">status: in development</p>
        <h1 id="soon-title" className="mt-6 text-h1 font-semibold">
          {title}
        </h1>
        <p className="mt-3 text-fg-muted">{description}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/projects">Browse projects</ButtonLink>
          <ButtonLink href="/" variant="secondary">
            Home
          </ButtonLink>
        </div>
      </Window>
    </Container>
  );
}
