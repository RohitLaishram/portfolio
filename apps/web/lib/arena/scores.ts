'use client';

import { useSyncExternalStore } from 'react';
import type { GameSlug } from './games';

/**
 * Best scores per game, kept in this browser only (no accounts). Versioned key;
 * every storage access is wrapped because localStorage can throw (private mode).
 */

export const SCORES_KEY = 'dev-os:arena:scores:v1';
const CHANGE_EVENT = 'dev-os:arena-scores';

export type Scores = Partial<Record<GameSlug, number>>;

const EMPTY: Scores = Object.freeze({});

export function parseScores(raw: string | null): Scores {
  if (!raw) return EMPTY;
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null || Array.isArray(data)) return EMPTY;
    const out: Scores = {};
    for (const slug of ['snake', 'stack', 'merge'] as const) {
      const v = (data as Record<string, unknown>)[slug];
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) out[slug] = Math.floor(v);
    }
    return out;
  } catch {
    return EMPTY;
  }
}

function read(): string | null {
  try {
    return window.localStorage.getItem(SCORES_KEY);
  } catch {
    return null;
  }
}

let cachedRaw: string | null | undefined;
let cached: Scores = EMPTY;

function getSnapshot(): Scores {
  const raw = read();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parseScores(raw);
  }
  return cached;
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === SCORES_KEY) onChange();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function write(scores: Scores | null) {
  try {
    if (scores) window.localStorage.setItem(SCORES_KEY, JSON.stringify(scores));
    else window.localStorage.removeItem(SCORES_KEY);
  } catch {
    // Storage unavailable: scores simply aren't persisted.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Saves the score if it beats the stored best. Returns true for a new best. */
export function recordScore(slug: GameSlug, score: number): boolean {
  const current = getSnapshot();
  if (score <= (current[slug] ?? 0)) return false;
  write({ ...current, [slug]: score });
  return true;
}

export function resetScores() {
  write(null);
}

export function useScores(): Scores {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}
