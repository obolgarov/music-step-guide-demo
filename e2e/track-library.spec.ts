import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Answer YouTube's title lookup locally, so the test doesn't depend on the network.
  await page.route('https://www.youtube.com/oembed**', (route) =>
    route.fulfill({ json: { title: 'Elektronomia - Sky High' } }),
  );
  // Don't load YouTube's player when a track page opens.
  await page.route('https://www.youtube.com/iframe_api', (route) => route.abort());
});

test('adds a YouTube link, keeps it after reloading, and opens it', async ({ page }) => {
  await page.goto('./');

  await page.getByLabel('YouTube link', { exact: true }).fill('https://youtu.be/TW9d8vYrVFQ');
  await expect(page.getByLabel('Title', { exact: true })).toHaveValue('Elektronomia - Sky High');
  await page.getByLabel('Title', { exact: true }).fill('My practice song');
  await page.getByRole('button', { name: 'Add track' }).click();

  const yourTracks = page.getByRole('region', { name: 'Your tracks' });
  await expect(yourTracks.getByRole('link', { name: 'My practice song' })).toBeVisible();

  await page.reload();
  await yourTracks.getByRole('link', { name: 'My practice song' }).click();

  await expect(page).toHaveURL(/#\/track\/.+/);
  await expect(page.getByRole('heading', { level: 1, name: 'My practice song' })).toBeVisible();
});

test('built-in tracks are already in the track list and open their track page', async ({
  page,
}) => {
  await page.goto('./');

  await page
    .getByRole('region', { name: 'Your tracks' })
    .getByRole('link', { name: 'Sexteto Mayor – Danzarín' })
    .click();

  await expect(page).toHaveURL(/#\/track\/danzarin$/);
});
