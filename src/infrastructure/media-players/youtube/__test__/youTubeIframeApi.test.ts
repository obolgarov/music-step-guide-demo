import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { YouTubeIframeApi } from '../youTubeIframeApi';

// The loader remembers its result in module state, so each test imports a fresh copy.
async function importFreshLoader() {
  vi.resetModules();
  return (await import('../youTubeIframeApi')).loadYouTubeIframeApi;
}

function youTubeScripts() {
  return document.head.querySelectorAll('script[src="https://www.youtube.com/iframe_api"]');
}

describe('loadYouTubeIframeApi', () => {
  beforeEach(() => {
    youTubeScripts().forEach((script) => script.remove());
    delete window.YT;
  });
  afterEach(() => {
    delete window.YT;
    delete window.onYouTubeIframeAPIReady;
  });

  it("adds YouTube's script once and resolves when YouTube reports it is ready", async () => {
    const loadYouTubeIframeApi = await importFreshLoader();

    const first = loadYouTubeIframeApi();
    const second = loadYouTubeIframeApi();
    expect(youTubeScripts()).toHaveLength(1);

    const fakeApi = { Player: vi.fn() } as unknown as YouTubeIframeApi;
    window.YT = fakeApi;
    window.onYouTubeIframeAPIReady?.();

    expect(await first).toBe(fakeApi);
    expect(await second).toBe(fakeApi);
  });

  it('rejects with a readable message when the script fails to load, and allows a retry', async () => {
    const loadYouTubeIframeApi = await importFreshLoader();

    const attempt = loadYouTubeIframeApi();
    youTubeScripts()[0]?.dispatchEvent(new Event('error'));

    await expect(attempt).rejects.toThrow('Could not load the YouTube player');
    loadYouTubeIframeApi();
    expect(youTubeScripts()).toHaveLength(2);
  });
});
