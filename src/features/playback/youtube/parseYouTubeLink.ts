import type { TrackSource } from '@/domain/media';

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set(['youtube.com', 'm.youtube.com', 'music.youtube.com']);

/**
 * Recognises the usual forms of YouTube video links:
 *   youtube.com/watch?v=ID, youtu.be/ID, youtube.com/shorts/ID, youtube.com/embed/ID
 * (with or without "www.", "https://", or extra parameters such as a start time).
 */
export function parseYouTubeLink(link: string): TrackSource | undefined {
  const url = parseUrl(link);
  if (!url) return undefined;

  const host = url.hostname.replace(/^www\./, '');
  const pathParts = url.pathname.split('/').filter(Boolean);

  let videoId: string | null | undefined;
  if (host === 'youtu.be') {
    videoId = pathParts[0];
  } else if (YOUTUBE_HOSTS.has(host)) {
    if (pathParts[0] === 'watch') videoId = url.searchParams.get('v');
    if (pathParts[0] === 'shorts' || pathParts[0] === 'embed') videoId = pathParts[1];
  }

  return videoId && VIDEO_ID.test(videoId) ? { kind: 'youtube', videoId } : undefined;
}

function parseUrl(link: string): URL | undefined {
  const trimmed = link.trim();
  try {
    return new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch {
    return undefined;
  }
}
