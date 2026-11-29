import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const routes = [
  '/',
  '/about',
  '/experience',
  '/projects',
  '/projects/magicbox',
  '/projects/mcp-forge',
  '/projects/jh-eps',
  '/projects/genspark',
  '/projects/korou-archive',
  '/projects/library-management',
  '/skills',
  '/resume',
  '/contact',
  '/arena',
  '/arena/snake',
  '/arena/stack',
  '/arena/merge',
  '/terminal',
  '/this-does-not-exist',
];

for (const route of routes) {
  test(`no serious accessibility violations on ${route}`, async ({ page }) => {
    await page.goto(route);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const serious = results.violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`);
    expect(serious).toEqual([]);
  });
}
