export type TrackId = string;

/** Where a track's media comes from and how to play it. */
export type TrackSource = { kind: 'youtube'; videoId: string };

/** A piece of music (or a video with music) that a choreography is made for. */
export interface Track {
  id: TrackId;
  title: string;
  source: TrackSource;
  /** Built-in tracks ship with the app and are in every track list; user tracks were added. */
  origin: 'built-in' | 'user';
}
