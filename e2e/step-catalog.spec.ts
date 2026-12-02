import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // No network in end-to-end tests: YouTube and the example image are blocked.
  await page.route('https://www.youtube.com/**', (route) => route.abort());
  await page.route('https://example.com/**', (route) => route.abort());
});

test('adds a dance step to the catalog and places it in a track', async ({ page }) => {
  await page.goto('./#/catalog');

  await page.getByRole('button', { name: '+ Add dance step' }).click();
  const editor = page.getByRole('dialog', { name: 'Add dance step' });
  await editor.getByLabel('Name', { exact: true }).fill('Moonwalk');
  await editor.getByLabel('Image link', { exact: true }).fill('https://example.com/moonwalk.png');
  await editor.getByRole('button', { name: 'Add dance step' }).click();
  await expect(
    page.getByRole('region', { name: 'Your steps' }).getByRole('article', { name: 'Moonwalk' }),
  ).toBeVisible();

  await page.goto('./#/track/sky-high');
  const reel = page.getByRole('region', { name: 'Steps' });
  await reel.getByRole('button', { name: '+ Add step at 0:00' }).click();
  const stepEditor = page.getByRole('dialog', { name: 'Add step' });
  await stepEditor.locator('label', { hasText: 'Moonwalk' }).click();
  await stepEditor.getByRole('button', { name: 'Add step' }).click();

  await expect(reel.getByRole('button', { name: /^Moonwalk at 0:00/ })).toBeVisible();
});
