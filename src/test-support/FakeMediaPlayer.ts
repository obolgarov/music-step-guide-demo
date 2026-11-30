/**
 * A media player for tests: it plays nothing, and the test controls time and events.
 * Use it instead of YouTube so tests are fast, deterministic and work offline.
 */
import type { TrackSource } from '@/domain/media';
import { seconds, type Seconds } from '@/domain/shared';
import {
  ListenerSet,
  parseYouTubeLink,
  PlayerRegistry,
  type MediaPlayer,
  type PlaybackStatus,
  type TrackLookupResult,
  type Unsubscribe,
} from '@/features/playback';

export class FakeMediaPlayer implements MediaPlayer {
  status: PlaybackStatus = { kind: 'loading' };
  currentTime: Seconds = seconds(0);
  mountedSource: TrackSource | undefined;
  isDestroyed = false;

  private readonly statusListeners = new ListenerSet<PlaybackStatus>();
  private readonly timeListeners = new ListenerSet<Seconds>();

  constructor(private readonly duration: Seconds = seconds(180)) {}

  async mount(container: HTMLElement, source: TrackSource): Promise<void> {
    this.mountedSource = source;
    const screen = document.createElement('div');
    screen.textContent = 'Fake media player';
    container.append(screen);
    this.setStatus({ kind: 'paused' });
  }

  play(): void {
    this.setStatus({ kind: 'playing' });
  }

  pause(): void {
    this.setStatus({ kind: 'paused' });
  }

  seekTo(time: Seconds): void {
    this.advanceTo(time);
  }

  getDuration(): Seconds | undefined {
    return this.status.kind === 'loading' ? undefined : this.duration;
  }

  onStatusChange(listener: (status: PlaybackStatus) => void): Unsubscribe {
    return this.statusListeners.add(listener);
  }

  onTimeChange(listener: (time: Seconds) => void): Unsubscribe {
    return this.timeListeners.add(listener);
  }

  destroy(): void {
    this.isDestroyed = true;
    this.statusListeners.clear();
    this.timeListeners.clear();
  }

  // --- Test controls ---

  /** Moves the playhead, as if the track had played (or been seeked) to `time`. */
  advanceTo(time: number): void {
    this.currentTime = seconds(time);
    this.timeListeners.notify(this.currentTime);
  }

  /** Simulates the player failing, e.g. a video that can't be embedded. */
  fail(message: string): void {
    this.setStatus({ kind: 'error', message });
  }

  /** Simulates the track reaching its end. */
  end(): void {
    this.advanceTo(this.duration);
    this.setStatus({ kind: 'ended' });
  }

  private setStatus(status: PlaybackStatus): void {
    this.status = status;
    this.statusListeners.notify(status);
  }
}

/**
 * A player registry that recognises real YouTube links but creates FakeMediaPlayers and never
 * contacts YouTube. `players` lists every player it created, so a test can control the one a
 * component uses. By default a lookup finds every video, titled "Video <id>"; pass `lookUpTrack`
 * to simulate other answers.
 */
export function createFakePlayerRegistry(
  options: { lookUpTrack?: (source: TrackSource) => Promise<TrackLookupResult> } = {},
): {
  playerRegistry: PlayerRegistry;
  players: FakeMediaPlayer[];
} {
  const players: FakeMediaPlayer[] = [];
  const playerRegistry = new PlayerRegistry([
    {
      kind: 'youtube',
      parseLink: parseYouTubeLink,
      lookUpTrack:
        options.lookUpTrack ??
        (async (source) => ({ kind: 'found', title: `Video ${source.videoId}` })),
      createPlayer: () => {
        const player = new FakeMediaPlayer();
        players.push(player);
        return player;
      },
    },
  ]);
  return { playerRegistry, players };
}
