'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { Dir } from '@/lib/arena/rng';

export type Phase = 'ready' | 'playing' | 'paused' | 'over';

/**
 * State that timers and key handlers can read synchronously. All writes go
 * through `commit`, which keeps the ref and React state in step.
 */
export function useGameState<T>(init: () => T) {
  const [state, setState] = useState(init);
  const ref = useRef(state);
  const commit = useCallback((next: T) => {
    ref.current = next;
    setState(next);
  }, []);
  const get = useCallback(() => ref.current, []);
  return [state, get, commit] as const;
}

/** Calls `onTick` every `ms` while `running`. Uses the latest callback without restarting. */
export function useTicker(onTick: () => void, ms: number, running: boolean) {
  const saved = useRef(onTick);
  useEffect(() => {
    saved.current = onTick;
  }, [onTick]);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => saved.current(), ms);
    return () => window.clearInterval(id);
  }, [ms, running]);
}

/** Pauses when the tab is hidden or the window loses focus. */
export function useAutoPause(playing: boolean, pause: () => void) {
  useEffect(() => {
    if (!playing) return;
    const onHide = () => {
      if (document.hidden) pause();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('blur', pause);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('blur', pause);
    };
  }, [playing, pause]);
}

const KEY_DIR: Record<string, Dir> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
};

export const keyToDir = (key: string): Dir | undefined =>
  KEY_DIR[key.length === 1 ? key.toLowerCase() : key];

/**
 * Page-level game keys. Ignored while typing, inside dialogs (terminal, palette)
 * or with modifiers held. Space/Enter on a focused button stay with the button.
 * The handler returns true when it used the key, which suppresses page scroll.
 */
export function useGameKeys(onKey: (e: KeyboardEvent) => boolean) {
  const saved = useRef(onKey);
  useEffect(() => {
    saved.current = onKey;
  }, [onKey]);
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"], dialog')) return;
      if ((e.key === ' ' || e.key === 'Enter') && target?.closest('button, a')) return;
      if (saved.current(e)) e.preventDefault();
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);
}

/** Swipe (and optional tap) detection on an element via pointer events. */
export function useSwipe(
  ref: RefObject<HTMLElement | null>,
  onSwipe: (dir: Dir) => void,
  onTap?: () => void,
) {
  const saved = useRef({ onSwipe, onTap });
  useEffect(() => {
    saved.current = { onSwipe, onTap };
  }, [onSwipe, onTap]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let start: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      start = { x: e.clientX, y: e.clientY };
    };
    const up = (e: PointerEvent) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      start = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) {
        saved.current.onTap?.();
        return;
      }
      if (Math.abs(dx) > Math.abs(dy)) saved.current.onSwipe(dx > 0 ? 'right' : 'left');
      else saved.current.onSwipe(dy > 0 ? 'down' : 'up');
    };
    const cancel = () => {
      start = null;
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', cancel);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', cancel);
    };
  }, [ref]);
}

/** Reads design tokens (CSS custom properties) for canvas drawing. */
export function readTokens<K extends string>(names: readonly K[]): Record<K, string> {
  const style = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    names.map((n) => [n, style.getPropertyValue(`--${n}`).trim() || '#888']),
  ) as Record<K, string>;
}

/**
 * Keeps a canvas's backing store matched to its CSS size × devicePixelRatio and
 * calls `draw` with a context scaled to CSS pixels, on resize and whenever `draw` changes.
 */
export function useCanvas(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  const ref = useRef<HTMLCanvasElement>(null);
  const saved = useRef(draw);

  const paint = useCallback(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    saved.current(ctx, w, h);
  }, []);

  useEffect(() => {
    saved.current = draw;
    paint();
  }, [draw, paint]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ro = new ResizeObserver(paint);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [paint]);

  return ref;
}

/** Rounded rectangle helper for canvas cells. */
export function cell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  inset = 1,
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x + inset, y + inset, size - inset * 2, size - inset * 2, Math.min(4, size / 5));
  ctx.fill();
}
