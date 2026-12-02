import { render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDependencies } from '@/test-support/renderWithDependencies';
import App from '../App.svelte';
import type { AppDependencies } from '../createDependencies';

function goTo(hash: string) {
  window.location.hash = hash;
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

describe('App routing', () => {
  let dependencies: AppDependencies;

  beforeEach(async () => {
    dependencies = await createTestDependencies();
  });
  afterEach(() => goTo(''));

  it('shows the track library by default', () => {
    render(App, { props: { dependencies } });
    expect(screen.getByRole('heading', { level: 1, name: 'Tracks' })).toBeInTheDocument();
  });

  it('shows the page for the current hash and follows hash changes', async () => {
    render(App, { props: { dependencies } });

    goTo('#/catalog');
    expect(await screen.findByRole('heading', { level: 1, name: 'Step catalog' })).toBeVisible();

    goTo('#/track/danzarin');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Sexteto Mayor – Danzarín' }),
    ).toBeVisible();
  });

  it('marks the current page in the main navigation', async () => {
    render(App, { props: { dependencies } });
    goTo('#/catalog');

    const catalogLink = await screen.findByRole('link', { name: 'Step catalog' });
    expect(catalogLink).toHaveAttribute('aria-current', 'page');
  });

  it('shows a not-found page for unknown paths', async () => {
    render(App, { props: { dependencies } });
    goTo('#/does-not-exist');
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeVisible();
  });
});
