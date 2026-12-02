import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Don't load YouTube in end-to-end tests: steps can be edited without the video.
  await page.route('https://www.youtube.com/**', (route) => route.abort());
});

test('adds a step, keeps it after reloading, and resets the track to its default', async ({
  page,
}) => {
  await page.goto('./#/track/danzarin');
  const reel = page.getByRole('region', { name: 'Steps' });

  await reel.getByRole('button', { name: '+ Add step at 0:00' }).click();
  const editor = page.getByRole('dialog', { name: 'Add step' });
  await editor.locator('label', { hasText: 'Giro' }).click();
  await expect(editor.getByRole('radio', { name: 'Giro' })).toBeChecked();
  await editor.getByLabel('Starts at', { exact: true }).fill('0:45.5');
  await editor.getByLabel('Starts at', { exact: true }).press('Enter');
  await editor.getByRole('button', { name: 'Add step' }).click();
  await expect(reel.getByRole('button', { name: 'Giro at 0:45', exact: true })).toBeVisible();

  await page.reload();
  await expect(reel.getByRole('button', { name: 'Giro at 0:45', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Actions for Sexteto Mayor – Danzarín' }).click();
  await page.getByRole('menuitem', { name: 'Reset to default' }).click();
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(reel.getByRole('button', { name: 'Giro at 0:45', exact: true })).toHaveCount(0);
});
