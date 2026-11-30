import type { TrackSource } from '@/domain/media';
import { seconds, type Seconds } from '@/domain/shared';
import type { MediaPlayer, PlaybackStatus, Unsubscribe } from './MediaPlayer';

/**
 * Playback of one track, as reactive state for the UI: status, current time (the playhead) and
 * duration, plus play/pause/seek. Works the same for every kind of track source.
 */
export class Playback {
  status: PlaybackStatus = $state({ kind: 'loading' });
  currentTime: Seconds = $state(seconds(0));
  duration: Seconds | undefined = $state(undefined);
  readonly isPlaying = $derived(this.status.kind === 'playing');

  private readonly unsubscribes: Unsubscribe[];

  constructor(
    private readonly player: MediaPlayer,
    readonly source: TrackSource,
  ) {
    this.unsubscribes = [
      player.onStatusChange((status) => {
        this.status = status;
        this.duration = player.getDuration();
      }),
      player.onTimeChange((time) => {
        this.currentTime = time;
      }),
    ];
  }

  /** Shows the player inside `container`. Called by PlayerHost. */
  mount(container: HTMLElement): Promise<void> {
    return this.player.mount(container, this.source);
  }

  play(): void {
    this.player.play();
  }

  pause(): void {
    this.player.pause();
  }

  togglePlay(): void {
    if (this.isPlaying) this.pause();
    else this.play();
  }

  seekTo(time: Seconds): void {
    this.player.seekTo(time);
  }

  destroy(): void {
    for (const unsubscribe of this.unsubscribes) unsubscribe();
    this.player.destroy();
  }
}
