import { expect, test } from '@playwright/test';

test.describe('Terminal', () => {
  test('full page: help, project detail, open navigates', async ({ page }) => {
    await page.goto('/terminal');
    const input = page.getByLabel(/Terminal command/);
    const log = page.getByRole('log', { name: 'Terminal output' });

    await input.fill('help');
    await input.press('Enter');
    await expect(log).toContainText('projects [slug]');

    await input.fill('projects jh-eps');
    await input.press('Enter');
    await expect(log.getByRole('link', { name: '/projects/jh-eps' })).toBeVisible();

    await input.fill('projcts');
    await input.press('Enter');
    await expect(log).toContainText('command not found: projcts');

    await input.fill('open genspark');
    await input.press('Enter');
    await expect(page).toHaveURL(/\/projects\/genspark$/);
  });

  test('Tab completes and ↑ recalls history', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard journey is desktop-only');
    await page.goto('/terminal');
    const input = page.getByLabel(/Terminal command/);
    await input.fill('who');
    await input.press('Tab');
    await expect(input).toHaveValue('whoami ');
    await input.press('Enter');
    await expect(page.getByRole('log')).toContainText('Rohit Laishram');
    await input.press('ArrowUp');
    await expect(input).toHaveValue('whoami');
  });

  test('mobile command chips run commands', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'chips are mobile-only');
    await page.goto('/terminal');
    await page.getByRole('button', { name: 'contact', exact: true }).click();
    await expect(page.getByRole('log')).toContainText('laishramrohit15@gmail.com');
  });

  test('backtick opens the overlay anywhere; Esc closes it', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard shortcut is desktop-only');
    await page.goto('/about');
    await page.keyboard.press('`');
    const dialog = page.getByRole('dialog', { name: 'Terminal' });
    await expect(dialog).toBeVisible();
    const input = dialog.getByLabel(/Terminal command/);
    await expect(input).toBeFocused();
    await input.fill('contact');
    await input.press('Enter');
    await expect(dialog.getByRole('link', { name: 'laishramrohit15@gmail.com' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('hero button opens the overlay', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /open terminal/ }).click();
    await expect(page.getByRole('dialog', { name: 'Terminal' })).toBeVisible();
  });
});

test.describe('Command palette', () => {
  test('⌘K / Ctrl+K searches projects and navigates', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard shortcut is desktop-only');
    await page.goto('/');
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: 'Command palette' });
    await expect(dialog).toBeVisible();
    const box = dialog.getByRole('combobox');
    await box.fill('genspark');
    await expect(dialog.getByRole('option', { name: /Genspark/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await box.press('Enter');
    await expect(page).toHaveURL(/\/projects\/genspark$/);
  });

  test('menubar search button opens it and can launch the terminal', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Search apps and projects' }).click();
    const dialog = page.getByRole('dialog', { name: 'Command palette' });
    await dialog.getByRole('combobox').fill('terminal');
    await dialog.getByRole('option', { name: /Open terminal/ }).click();
    await expect(page.getByRole('dialog', { name: 'Terminal' })).toBeVisible();
  });
});
