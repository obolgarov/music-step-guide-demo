/**
 * The paths of the app's pages. Links use these instead of spelling out URLs, and the route table
 * in app/routes.ts uses the same patterns. Paths go after the "#" in the URL (hash routing).
 */

export const trackListPath = '/';
export const catalogPath = '/catalog';
export const playbackTestPath = '/dev/playback'; // temporary test page

export function trackPagePath(trackId: string): string {
  return `/track/${encodeURIComponent(trackId)}`;
}

/** The href for a link to a path, e.g. linkTo(trackPagePath(id)) → "#/track/abc". */
export function linkTo(path: string): string {
  return `#${path}`;
}
