import { gameHref, GAMES } from '@/lib/arena/games';
import { apps } from '@/lib/nav';
import type { OsIndex } from './index-types';

export type PaletteAction =
  { kind: 'navigate'; href: string } | { kind: 'terminal' } | { kind: 'copy'; text: string };

export type PaletteItem = {
  id: string;
  group: 'Apps' | 'Projects' | 'Actions';
  label: string;
  hint?: string;
  keywords?: string;
  action: PaletteAction;
};

export function buildPaletteItems(index: OsIndex | null): PaletteItem[] {
  const appItems: PaletteItem[] = Object.values(apps).map((a) => ({
    id: `app:${a.href}`,
    group: 'Apps',
    label: a.label,
    hint: a.app,
    action: { kind: 'navigate', href: a.href },
  }));
  const projectItems: PaletteItem[] = (index?.projects ?? []).map((p) => ({
    id: `project:${p.slug}`,
    group: 'Projects',
    label: p.title,
    hint: p.tagline,
    keywords: `${p.slug} ${p.stack.join(' ')}`,
    action: { kind: 'navigate', href: `/projects/${p.slug}` },
  }));
  const actions: PaletteItem[] = [
    {
      id: 'action:terminal',
      group: 'Actions',
      label: 'Open terminal',
      hint: '`',
      keywords: 'shell cli console',
      action: { kind: 'terminal' },
    },
    ...GAMES.map((g) => ({
      id: `action:play-${g.slug}`,
      group: 'Actions' as const,
      label: `Play ${g.title}`,
      keywords: 'arena game retro',
      action: { kind: 'navigate' as const, href: gameHref(g.slug) },
    })),
    ...(index
      ? [
          {
            id: 'action:email',
            group: 'Actions' as const,
            label: 'Copy email address',
            hint: index.profile.email,
            keywords: 'contact mail',
            action: { kind: 'copy' as const, text: index.profile.email },
          },
        ]
      : []),
  ];
  return [...appItems, ...projectItems, ...actions];
}

/** Rank: label prefix > word prefix > substring anywhere (label, hint, keywords). */
export function filterPalette(items: PaletteItem[], query: string): PaletteItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  const scored: { item: PaletteItem; score: number }[] = [];
  for (const item of items) {
    const label = item.label.toLowerCase();
    const rest = `${item.hint ?? ''} ${item.keywords ?? ''}`.toLowerCase();
    const score = label.startsWith(q)
      ? 3
      : label.split(/\s+/).some((w) => w.startsWith(q))
        ? 2
        : label.includes(q) || rest.includes(q)
          ? 1
          : 0;
    if (score) scored.push({ item, score });
  }
  return scored.sort((a, b) => b.score - a.score).map((s) => s.item);
}
