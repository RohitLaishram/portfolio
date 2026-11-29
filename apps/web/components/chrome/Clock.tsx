'use client';

import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 15_000);
  return () => window.clearInterval(id);
}

/** Local time in a fixed time zone; renders a placeholder on the server to avoid hydration mismatch. */
export function Clock({ timeZone, label }: { timeZone: string; label: string }) {
  const time = useSyncExternalStore(
    subscribe,
    () =>
      new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone }).format(
        new Date(),
      ),
    () => null,
  );
  return (
    <span>
      <time suppressHydrationWarning>{time ?? '--:--'}</time> {label}
    </span>
  );
}
