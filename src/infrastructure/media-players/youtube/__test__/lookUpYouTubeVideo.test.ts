import { describe, expect, it, vi } from 'vitest';
import { lookUpYouTubeVideo } from '../lookUpYouTubeVideo';

const source = { kind: 'youtube', videoId: 'TW9d8vYrVFQ' } as const;

function respondWith(status: number, body?: unknown) {
  return vi.fn(
    async () => new Response(body === undefined ? null : JSON.stringify(body), { status }),
  );
}

describe('lookUpYouTubeVideo', () => {
  it("asks YouTube's oEmbed endpoint about the video", async () => {
    const fetchJson = respondWith(200, { title: 'Song' });

    await lookUpYouTubeVideo(source, fetchJson);

    expect(fetchJson).toHaveBeenCalledWith(
      'https://www.youtube.com/oembed?format=json&url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DTW9d8vYrVFQ',
    );
  });

  it('returns the title of a video that can be played', async () => {
    const result = await lookUpYouTubeVideo(source, respondWith(200, { title: '  Sky High ' }));
    expect(result).toEqual({ kind: 'found', title: 'Sky High' });
  });

  it.each([400, 404])('reports a missing video (status %i)', async (status) => {
    const result = await lookUpYouTubeVideo(source, respondWith(status));
    expect(result).toEqual({
      kind: 'unavailable',
      reason: 'This video was not found. Check the link.',
    });
  });

  it.each([401, 403])('reports a video that cannot be embedded (status %i)', async (status) => {
    const result = await lookUpYouTubeVideo(source, respondWith(status));
    expect(result).toMatchObject({ kind: 'unavailable' });
  });

  it('cannot tell when the request fails or the answer is unexpected', async () => {
    const offline = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    });
    expect(await lookUpYouTubeVideo(source, offline)).toEqual({ kind: 'unknown' });
    expect(await lookUpYouTubeVideo(source, respondWith(500))).toEqual({ kind: 'unknown' });
    expect(await lookUpYouTubeVideo(source, respondWith(200, { noTitle: true }))).toEqual({
      kind: 'unknown',
    });
  });
});
