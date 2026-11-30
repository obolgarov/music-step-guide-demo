import type { TrackSource } from '@/domain/media';
import type { TrackLookupResult } from '../MediaPlayer';

/**
 * Asks YouTube's oEmbed endpoint about a video: it returns the title, and its status code tells
 * whether the video exists and allows embedding. YouTube allows this request from any website.
 */
export async function lookUpYouTubeVideo(
  source: TrackSource,
  fetchJson: typeof fetch = fetch,
): Promise<TrackLookupResult> {
  const videoUrl = `https://www.youtube.com/watch?v=${source.videoId}`;
  const oEmbedUrl = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(videoUrl)}`;

  let response: Response;
  try {
    response = await fetchJson(oEmbedUrl);
  } catch {
    return { kind: 'unknown' };
  }

  switch (response.status) {
    case 200:
      return titleFrom(await response.json().catch(() => undefined));
    case 400:
    case 404:
      return { kind: 'unavailable', reason: 'This video was not found. Check the link.' };
    case 401:
    case 403:
      return {
        kind: 'unavailable',
        reason: "The owner of this video doesn't allow it to be played in other apps.",
      };
    default:
      return { kind: 'unknown' };
  }
}

function titleFrom(body: unknown): TrackLookupResult {
  const title = (body as { title?: unknown } | undefined)?.title;
  return typeof title === 'string' && title.trim() !== ''
    ? { kind: 'found', title: title.trim() }
    : { kind: 'unknown' };
}
