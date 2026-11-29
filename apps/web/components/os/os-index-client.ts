'use client';

import type { OsIndex } from '@/lib/os/index-types';

let pending: Promise<OsIndex> | null = null;

/** Fetched once per session, on first use of the terminal or palette. */
export function loadOsIndex(): Promise<OsIndex> {
  pending ??= fetch('/os-index.json')
    .then((r) => {
      if (!r.ok) throw new Error(`os-index ${r.status}`);
      return r.json() as Promise<OsIndex>;
    })
    .catch((e: unknown) => {
      pending = null; // allow a retry
      throw e;
    });
  return pending;
}
