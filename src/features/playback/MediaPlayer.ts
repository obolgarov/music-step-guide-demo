import type { TrackSource } from '@/domain/media';
import type { Seconds } from '@/domain/shared';

export type Unsubscribe = () => void;

export type PlaybackStatus =
  | { kind: 'loading' }
  | { kind: 'paused' }
  | { kind: 'playing' }
  | { kind: 'ended' }
  | { kind: 'error'; message: string };

/**
 * Plays one track source. Each kind of track source has its own implementation (an adapter),
 * e.g. `YouTubePlayer`. The rest of the app only talks to this interface.
 */
export interface MediaPlayer {
  /** Shows the player inside `container` and loads `source`. Resolves when it's ready to play. */
  mount(container: HTMLElement, source: TrackSource): Promise<void>;
  play(): void;
  pause(): void;
  seekTo(time: Seconds): void;
  /** The track's length, once the player knows it. */
  getDuration(): Seconds | undefined;
  onStatusChange(listener: (status: PlaybackStatus) => void): Unsubscribe;
  /** Called whenever the current playback position changes (while playing, and after seeking). */
  onTimeChange(listener: (time: Seconds) => void): Unsubscribe;
  /** Removes the player and stops all listeners. */
  destroy(): void;
}

/** What looking up a track source found out, before the track is added. */
export type TrackLookupResult =
  | { kind: 'found'; title: string }
  /** The source exists but can't be played in the app, or doesn't exist. */
  | { kind: 'unavailable'; reason: string }
  /** The lookup itself failed (e.g. offline). The track may still be fine. */
  | { kind: 'unknown' };

/** Everything the app needs to support one kind of track source. */
export interface TrackSourceAdapter {
  kind: TrackSource['kind'];
  /** Recognises a link the user pasted, e.g. a YouTube URL. Returns undefined if it isn't one. */
  parseLink(link: string): TrackSource | undefined;
  /** Checks that a source can be played, and finds its title. */
  lookUpTrack(source: TrackSource): Promise<TrackLookupResult>;
  createPlayer(): MediaPlayer;
}
