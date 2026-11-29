'use client';

import dynamic from 'next/dynamic';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

/**
 * Global OS shortcuts: ` toggles the terminal overlay, ⌘K / Ctrl+K the command
 * palette. Both UIs are code-split and load on first open, so they cost nothing
 * on the initial page load.
 */

const TerminalOverlay = dynamic(() => import('./TerminalOverlay').then((m) => m.TerminalOverlay), {
  ssr: false,
});
const CommandPalette = dynamic(() => import('./CommandPalette').then((m) => m.CommandPalette), {
  ssr: false,
});

type OsContextValue = {
  openTerminal: () => void;
  openPalette: () => void;
};

const OsContext = createContext<OsContextValue | null>(null);

export function useOs(): OsContextValue {
  const ctx = useContext(OsContext);
  if (!ctx) throw new Error('useOs must be used inside <OsProvider>');
  return ctx;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

export function OsProvider({ children }: { children: ReactNode }) {
  const [terminal, setTerminal] = useState(false);
  const [palette, setPalette] = useState(false);
  const [mounted, setMounted] = useState({ terminal: false, palette: false });

  const openTerminal = useCallback(() => {
    setPalette(false);
    setMounted((m) => ({ ...m, terminal: true }));
    setTerminal(true);
  }, []);
  const openPalette = useCallback(() => {
    setTerminal(false);
    setMounted((m) => ({ ...m, palette: true }));
    setPalette(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (palette) setPalette(false);
        else openPalette();
        return;
      }
      if (e.key === '`' && !e.metaKey && !e.ctrlKey && !e.altKey && !isTypingTarget(e.target)) {
        if (window.location.pathname === '/terminal') return;
        e.preventDefault();
        if (terminal) setTerminal(false);
        else openTerminal();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [palette, terminal, openPalette, openTerminal]);

  const value = useMemo(() => ({ openTerminal, openPalette }), [openTerminal, openPalette]);

  return (
    <OsContext.Provider value={value}>
      {children}
      {mounted.terminal ? (
        <TerminalOverlay open={terminal} onClose={() => setTerminal(false)} />
      ) : null}
      {mounted.palette ? (
        <CommandPalette
          open={palette}
          onClose={() => setPalette(false)}
          onOpenTerminal={openTerminal}
        />
      ) : null}
    </OsContext.Provider>
  );
}
