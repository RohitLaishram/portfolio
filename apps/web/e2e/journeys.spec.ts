import { expect, test } from '@playwright/test';

test.describe('J1 — recruiter, 30-second test', () => {
  test('first viewport shows name, role, headline, years, location and CTAs', async ({ page }) => {
    await page.goto('/');
    const hero = page.getByRole('region', { name: /I modernise legacy systems/ });
    await expect(hero.getByRole('heading', { level: 1 })).toBeInViewport();
    await expect(page.getByText('Rohit Laishram — Full Stack Developer')).toBeInViewport();
    await expect(page.getByRole('link', { name: 'View projects' })).toBeInViewport();
    await expect(page.getByRole('link', { name: 'Resume' }).first()).toBeInViewport();
  });

  test('reaches the resume in one tap and can print it', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('banner').getByRole('link', { name: 'Resume' }).click();
    await expect(page).toHaveURL(/\/resume$/);
    await expect(page.getByRole('heading', { name: 'Resume', level: 1 })).toBeVisible();
    await expect(page.getByRole('button', { name: /Print \/ Save as PDF/ })).toBeVisible();
    await expect(
      page.getByRole('region', { name: 'Resume' }).getByText('MagicBox').first(),
    ).toBeVisible();
  });
});

test.describe('J2 — engineering manager reads a case study', () => {
  test('home → JH EPS → sections → next project', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /JH EPS/ }).click();
    await expect(page).toHaveURL(/\/projects\/jh-eps$/);
    for (const name of ['Problem', 'Solution', 'My contributions', 'Architecture', 'Outcome']) {
      await expect(page.getByRole('heading', { name: new RegExp(name), level: 2 })).toBeVisible();
    }
    await expect(page.getByText('62 endpoints · JWT · RBAC')).toBeVisible();
    await page
      .getByRole('navigation', { name: 'More projects' })
      .getByRole('link', { name: /Next/ })
      .click();
    await expect(page).toHaveURL(/\/projects\/genspark$/);
  });

  test('unknown project slugs 404', async ({ page }) => {
    const res = await page.goto('/projects/not-a-project');
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'This page doesn’t exist.' })).toBeVisible();
  });
});

test.describe('J4 — keyboard only', () => {
  test('skip link moves focus to main content', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard journey is desktop-only');
    await page.goto('/about');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#content')).toBeFocused();
  });

  test('experience disclosures toggle with the keyboard', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard journey is desktop-only');
    await page.goto('/experience');
    const jh = page.locator('details', { hasText: 'JH EPS' });
    await expect(jh).not.toHaveAttribute('open', '');
    await jh.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(jh).toHaveAttribute('open', '');
  });
});

test.describe('Mobile navigation', () => {
  test('dock "More" sheet opens, navigates and closes', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'dock is mobile-only');
    await page.goto('/');
    await page
      .getByRole('navigation', { name: 'Dock' })
      .getByRole('button', { name: 'More' })
      .click();
    const sheet = page.getByRole('dialog', { name: '~/apps' });
    await expect(sheet).toBeVisible();
    await sheet.getByRole('link', { name: /Experience/ }).click();
    await expect(page).toHaveURL(/\/experience$/);
    await expect(sheet).toBeHidden();
  });

  test('no horizontal scroll on key pages', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile layout check');
    for (const route of [
      '/',
      '/projects/magicbox',
      '/experience',
      '/skills',
      '/resume',
      '/contact',
    ]) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, route).toBeLessThanOrEqual(0);
    }
  });
});

test.describe('Contact form', () => {
  test('shows field errors, then offers email when delivery is unavailable', async ({ page }) => {
    await page.goto('/contact');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.locator('form').getByRole('alert')).toHaveText(
      'Please fix the highlighted fields.',
    );
    await expect(page.getByLabel('Name')).toHaveAttribute('aria-invalid', 'true');

    await page.getByLabel('Name').fill('Ada Lovelace');
    await page.getByLabel('Email').fill('ada@example.com');
    await page.getByLabel('Reason').selectOption('JOB');
    await page
      .getByLabel('Message')
      .fill('We have a full stack role that matches your experience.');
    await page.getByRole('button', { name: 'Send message' }).click();

    const fallback = page.getByRole('link', { name: 'Send via your email app' });
    await expect(fallback).toBeVisible();
    await expect(fallback).toHaveAttribute(
      'href',
      /^mailto:laishramrohit15@gmail\.com\?subject=Job%20opportunity/,
    );
    await expect(page.getByLabel('Name')).toHaveValue('Ada Lovelace');
  });
});
