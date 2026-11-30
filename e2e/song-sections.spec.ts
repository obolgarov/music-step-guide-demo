import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Don't load YouTube in end-to-end tests: song sections can be edited without the video.
  await page.route('https://www.youtube.com/**', (route) => route.abort());
});

test('adds a song section, keeps it after reloading, and deletes it', async ({ page }) => {
  await page.goto('./#/track/sky-high');
  const bar = page.getByRole('region', { name: 'Song sections' });

  await bar.getByRole('button', { name: '+ Add section' }).click();
  const editor = page.getByRole('dialog', { name: 'Add song section' });
  await editor.getByLabel('Name', { exact: true }).fill('Outro');
  await editor.getByLabel('Starts at', { exact: true }).fill('1:40');
  await editor.getByLabel('Starts at', { exact: true }).press('Enter');
  await editor.getByLabel('Ends at', { exact: true }).fill('2:30');
  await editor.getByLabel('Ends at', { exact: true }).press('Enter');
  await editor.getByRole('button', { name: 'Add song section' }).click();
  await expect(bar.getByRole('button', { name: 'Outro, from 1:40' })).toBeVisible();

  await page.reload();
  await expect(bar.getByRole('button', { name: 'Outro, from 1:40' })).toBeVisible();

  await bar.getByRole('button', { name: 'Actions for Outro' }).click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await expect(bar.getByRole('button', { name: 'Outro, from 1:40' })).toHaveCount(0);
});
