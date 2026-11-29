import { describe, expect, it } from 'vitest';
import { buildPaletteItems, filterPalette } from './palette';

describe('palette', () => {
  const items = buildPaletteItems(null);

  it('works before the index loads (apps + actions only)', () => {
    expect(items.some((i) => i.group === 'Apps' && i.label === 'Projects')).toBe(true);
    expect(items.some((i) => i.group === 'Projects')).toBe(false);
  });

  it('ranks label prefix matches first and searches keywords', () => {
    expect(filterPalette(items, 'pro')[0]?.label).toBe('Projects');
    expect(filterPalette(items, 'shell')[0]?.label).toBe('Open terminal');
    expect(filterPalette(items, 'zzzz')).toEqual([]);
    expect(filterPalette(items, '  ')).toBe(items);
  });
});
