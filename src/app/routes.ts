import type { Component } from 'svelte';
import { PlaybackTestPage } from '@/features/playback-test';
import { CatalogPage } from '@/features/step-catalog';
import { TrackLibraryPage } from '@/features/track-library';
import { TrackPage } from '@/features/track-page';

export interface AppRoute {
  pattern: string;
  // Each page receives the route's parameters as props (e.g. "/track/:trackId" -> { trackId }).
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- pages have different prop types
  page: Component<any>;
}

/** All pages of the app. Paths are written after the "#" in the URL, e.g. "#/catalog". */
export const routes: readonly AppRoute[] = [
  { pattern: '/', page: TrackLibraryPage },
  { pattern: '/track/:trackId', page: TrackPage },
  { pattern: '/catalog', page: CatalogPage },
  { pattern: '/dev/playback', page: PlaybackTestPage }, // temporary manual test page
];
