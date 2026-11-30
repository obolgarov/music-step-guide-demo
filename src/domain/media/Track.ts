import type { Brand, Origin } from '../shared';

export type TrackId = Brand<string, 'TrackId'>;

/** Where a track's media comes from and how to play it. */
export type TrackSource = { kind: 'youtube'; videoId: string };

/** A piece of music (or a video with music) that a choreography is made for. */
export interface Track {
  id: TrackId;
  title: string;
  source: TrackSource;
  origin: Origin;
}
