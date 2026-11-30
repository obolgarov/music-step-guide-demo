import type { Component } from 'svelte';
import { CatalogPage } from '@/features/step-catalog';
import { PlaybackTestPage, TrackListPage, TrackPage } from '@/features/tracks';
import { catalogPath, playbackTestPath, trackListPath } from '@/shared/paths';

export interface AppRoute {
  pattern: string;
  /** The view shown for this URL; this is what makes it a page. Route parameters become props. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- views have different prop types
  view: Component<any>;
}

/** The app's pages. Paths come after the "#" in the URL; see shared/paths.ts. */
export const routes: readonly AppRoute[] = [
  { pattern: trackListPath, view: TrackListPage },
  { pattern: '/track/:trackId', view: TrackPage },
  { pattern: catalogPath, view: CatalogPage },
  { pattern: playbackTestPath, view: PlaybackTestPage }, // temporary manual test page
];
