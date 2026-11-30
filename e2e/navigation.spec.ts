import { expect, test } from '@playwright/test';

test('opens on the track library', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'Tracks' })).toBeVisible();
});

test('navigates between pages with the main navigation', async ({ page }) => {
  await page.goto('./');

  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Step catalog' })
    .click();
  await expect(page).toHaveURL(/#\/catalog$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Step catalog' })).toBeVisible();

  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Tracks' })
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tracks' })).toBeVisible();
});

test('opens a track page from a direct link', async ({ page }) => {
  await page.goto('./#/track/demo-track');
  await expect(page.getByRole('heading', { level: 1, name: 'Track: demo-track' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Steps' })).toBeVisible();
});

test('the page never scrolls sideways', async ({ page }) => {
  await page.goto('./#/track/demo-track');
  const hasHorizontalScroll = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalScroll).toBe(false);
});
