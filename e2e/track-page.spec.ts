import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Don't load YouTube in end-to-end tests: the step reel works without the video.
  await page.route('https://www.youtube.com/**', (route) => route.abort());
});

test('opens a track from the track list and shows its steps', async ({ page }) => {
  await page.goto('./');

  await page
    .getByRole('region', { name: 'Your tracks' })
    .getByRole('link', { name: 'Sexteto Mayor – Danzarín' })
    .click();

  await expect(
    page.getByRole('heading', { level: 1, name: 'Sexteto Mayor – Danzarín' }),
  ).toBeVisible();
  const reel = page.getByRole('region', { name: 'Steps' });
  await expect(reel.getByRole('button', { name: 'Salida at 0:09', exact: true })).toBeVisible();
  await expect(reel.getByRole('listitem', { name: 'Song section: Part B' })).toBeVisible();
});

test('says when a track does not exist', async ({ page }) => {
  await page.goto('./#/track/does-not-exist');
  await expect(page.getByRole('heading', { name: 'Track not found' })).toBeVisible();
});

test('the track page never scrolls sideways', async ({ page }) => {
  await page.goto('./#/track/danzarin');
  await expect(page.getByRole('region', { name: 'Steps' })).toBeVisible();

  const hasHorizontalScroll = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalScroll).toBe(false);
});
