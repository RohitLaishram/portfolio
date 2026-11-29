import { expect, test, type Page } from '@playwright/test';

const tileCount = (page: Page) => page.locator('[data-testid="merge-board"] [data-value]').count();

test.describe('Arena', () => {
  test('hub lists the three games and shows stored best scores', async ({ page }) => {
    await page.goto('/arena');
    await page.evaluate(() =>
      localStorage.setItem('dev-os:arena:scores:v1', JSON.stringify({ stack: 1200 })),
    );
    await page.reload();
    for (const name of ['Snake', 'Stack', 'Merge'])
      await expect(page.getByRole('link', { name: new RegExp(`^${name}`) })).toBeVisible();
    await expect(page.getByRole('link', { name: /^Stack/ })).toContainText('1200');

    await page.getByRole('link', { name: /^Merge/ }).click();
    await expect(page).toHaveURL(/\/arena\/merge$/);
    await expect(page.getByRole('link', { name: 'Merge', exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test('snake: arrow key starts, Space pauses, the wall ends the game', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'keyboard journey is desktop-only');
    await page.goto('/arena/snake');
    await expect(page.getByRole('button', { name: 'Start', exact: true })).toBeVisible();

    await page.keyboard.press('ArrowUp');
    await expect(page.getByRole('button', { name: 'Start', exact: true })).toBeHidden();
    await page.keyboard.press('Space');
    await expect(page.getByText('Paused', { exact: true })).toBeVisible();
    await page.keyboard.press('Space');
    await expect(page.getByText('Paused', { exact: true })).toBeHidden();

    // Heading up from mid-board without turning: the wall arrives within a few seconds.
    await expect(page.getByRole('button', { name: 'Play again' })).toBeVisible({
      timeout: 10_000,
    });
    await expect(page.getByRole('button', { name: 'Play again' })).toBeFocused();
  });

  test('stack: Space starts and hard-drops for points', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard journey is desktop-only');
    await page.goto('/arena/stack');
    await page.keyboard.press('Space');
    await expect(page.getByRole('button', { name: 'Start', exact: true })).toBeHidden();
    await page.keyboard.press('Space');
    await expect(page.getByTestId('stat-score')).not.toHaveText('0');
    await page.keyboard.press('p');
    await expect(page.getByText('Paused', { exact: true })).toBeVisible();
  });

  test('merge: every slide that moves adds a tile', async ({ page, isMobile }) => {
    await page.goto('/arena/merge');
    await expect.poll(() => tileCount(page)).toBe(2);
    const slides = ['left', 'up', 'right', 'down'] as const;
    for (const dir of slides) {
      if (isMobile) await page.getByRole('button', { name: `Slide ${dir}` }).tap();
      else await page.keyboard.press(`Arrow${dir[0]!.toUpperCase()}${dir.slice(1)}`);
    }
    await expect.poll(() => tileCount(page)).toBeGreaterThan(2);

    await page.getByRole('button', { name: 'Restart' }).click();
    await expect.poll(() => tileCount(page)).toBe(2);
  });

  test('snake: on-screen pad starts the game on touch devices', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'pad is shown on touch devices only');
    await page.goto('/arena/snake');
    await page.getByRole('button', { name: 'Up' }).tap();
    await expect(page.getByRole('button', { name: 'Start', exact: true })).toBeHidden();
  });
});
