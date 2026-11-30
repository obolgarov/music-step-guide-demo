import { render, screen } from '@testing-library/svelte';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../App.svelte';

function goTo(hash: string) {
  window.location.hash = hash;
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

describe('App routing', () => {
  afterEach(() => goTo(''));

  it('shows the track library by default', () => {
    render(App);
    expect(screen.getByRole('heading', { level: 1, name: 'Tracks' })).toBeInTheDocument();
  });

  it('shows the page for the current hash and follows hash changes', async () => {
    render(App);

    goTo('#/catalog');
    expect(await screen.findByRole('heading', { level: 1, name: 'Step catalog' })).toBeVisible();

    goTo('#/track/demo-track');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Track: demo-track' }),
    ).toBeVisible();
  });

  it('marks the current page in the main navigation', async () => {
    render(App);
    goTo('#/catalog');

    const catalogLink = await screen.findByRole('link', { name: 'Step catalog' });
    expect(catalogLink).toHaveAttribute('aria-current', 'page');
  });

  it('shows a not-found page for unknown paths', async () => {
    render(App);
    goTo('#/does-not-exist');
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeVisible();
  });
});
