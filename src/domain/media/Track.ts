import type { Brand, Origin } from '../shared';

export type TrackId = Brand<string, 'TrackId'>;

/**
 * Where a track's media comes from and how to play it.
 * Adding a new kind of source means adding a variant here and a player adapter for it.
 */
export type TrackSource = { kind: 'youtube'; videoId: string };
// later: | { kind: 'audio-url'; url: string }
// later: | { kind: 'local-file'; fileId: string }
// later: | { kind: 'spotify'; trackUri: string }

/** A piece of music (or a video with music) that a choreography is made for. */
export interface Track {
  id: TrackId;
  title: string;
  source: TrackSource;
  origin: Origin;
}
