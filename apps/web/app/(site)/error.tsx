'use client';

import { Button, ButtonLink, Container, Window } from '@/components/primitives';

export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Container className="pt-12">
      <Window path="~/error" aria-labelledby="error-title" className="mx-auto max-w-2xl">
        <p className="font-mono text-mono-sm text-danger">exit code 1</p>
        <h1 id="error-title" className="mt-2 text-h1 font-semibold">
          Something broke while rendering this page.
        </h1>
        <p className="mt-3 text-fg-muted">
          It’s not you. Try again, or head back home.
          {error.digest ? (
            <span className="font-mono text-mono-sm"> (ref {error.digest})</span>
          ) : null}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={reset}>Try again</Button>
          <ButtonLink href="/" variant="secondary">
            Home
          </ButtonLink>
        </div>
      </Window>
    </Container>
  );
}
