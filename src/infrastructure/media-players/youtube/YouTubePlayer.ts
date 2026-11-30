import type { Seconds, TrackSource } from '@/domain/media';
import { ListenerSet } from '../ListenerSet';
import type { MediaPlayer, PlaybackStatus, Unsubscribe } from '../MediaPlayer';
import {
  loadYouTubeIframeApi,
  YouTubePlayerState,
  type YouTubeApiPlayer,
  type YouTubeIframeApi,
} from './youTubeIframeApi';

/**
 * How often the current time is read while playing. YouTube's API has no "time changed" event,
 * so the player is asked for its time 10 times per second.
 */
export const TIME_POLL_INTERVAL_MS = 100;

/** Plays a YouTube video through YouTube's embedded IFrame player. */
export class YouTubePlayer implements MediaPlayer {
  /** Set only once YouTube reports the player is ready: before that, its methods don't exist. */
  private player: YouTubeApiPlayer | undefined;
  private isDestroyed = false;
  private status: PlaybackStatus = { kind: 'loading' };
  private timePollTimer: ReturnType<typeof setInterval> | undefined;
  private readonly statusListeners = new ListenerSet<PlaybackStatus>();
  private readonly timeListeners = new ListenerSet<Seconds>();

  /** `loadApi` can be replaced in tests with a stub of YouTube's API. */
  constructor(private readonly loadApi: () => Promise<YouTubeIframeApi> = loadYouTubeIframeApi) {}

  async mount(container: HTMLElement, source: TrackSource): Promise<void> {
    if (source.kind !== 'youtube') throw new Error(`YouTubePlayer can't play "${source.kind}"`);

    let api: YouTubeIframeApi;
    try {
      api = await this.loadApi();
    } catch (error) {
      this.setStatus({ kind: 'error', message: errorMessageOf(error) });
      return;
    }

    // YouTube replaces the element it's given with an iframe, so give it a child element and
    // leave the container itself to the caller.
    const replacedByIframe = document.createElement('div');
    container.append(replacedByIframe);

    await new Promise<void>((resolve) => {
      const createdPlayer = new api.Player(replacedByIframe, {
        videoId: source.videoId,
        width: '100%',
        height: '100%',
        playerVars: { playsinline: 1, rel: 0 },
        events: {
          onReady: () => {
            if (this.isDestroyed) {
              createdPlayer.destroy(); // removed from the page while it was still loading
            } else {
              this.player = createdPlayer;
              this.setStatus({ kind: 'paused' });
            }
            resolve();
          },
          onStateChange: (event) => this.handleYouTubeState(event.data),
          onError: (event) => {
            this.setStatus({ kind: 'error', message: youTubeErrorMessage(event.data) });
            resolve();
          },
        },
      });
    });
  }

  play(): void {
    this.player?.playVideo();
  }

  pause(): void {
    this.player?.pauseVideo();
  }

  seekTo(time: Seconds): void {
    if (!this.player) return;
    // YouTube starts playing when seeking a video that was never started ("cued"); seeking while
    // not playing should leave it paused, so pause again in that case.
    const shouldStayPaused = this.status.kind !== 'playing';
    this.player.seekTo(time, true);
    if (shouldStayPaused) this.player.pauseVideo();
    this.timeListeners.notify(time);
  }

  getDuration(): Seconds | undefined {
    const duration = this.player?.getDuration() ?? 0;
    return duration > 0 ? duration : undefined; // YouTube reports 0 until it knows
  }

  onStatusChange(listener: (status: PlaybackStatus) => void): Unsubscribe {
    return this.statusListeners.add(listener);
  }

  onTimeChange(listener: (time: Seconds) => void): Unsubscribe {
    return this.timeListeners.add(listener);
  }

  destroy(): void {
    this.isDestroyed = true;
    this.stopTimePolling();
    this.statusListeners.clear();
    this.timeListeners.clear();
    this.player?.destroy();
    this.player = undefined;
  }

  private handleYouTubeState(state: number): void {
    switch (state) {
      case YouTubePlayerState.playing:
        this.setStatus({ kind: 'playing' });
        break;
      case YouTubePlayerState.ended:
        this.setStatus({ kind: 'ended' });
        break;
      case YouTubePlayerState.paused:
      case YouTubePlayerState.cued:
      case YouTubePlayerState.unstarted:
        this.setStatus({ kind: 'paused' });
        break;
      // Buffering is a short pause inside playing or seeking; keep the current status.
    }
  }

  private setStatus(status: PlaybackStatus): void {
    // YouTube repeats states (e.g. "playing" again after a seek); only report real changes.
    if (status.kind === this.status.kind && status.kind !== 'error') return;
    this.status = status;
    if (status.kind === 'playing') this.startTimePolling();
    else this.stopTimePolling();
    this.reportCurrentTime();
    this.statusListeners.notify(status);
  }

  private startTimePolling(): void {
    if (this.timePollTimer !== undefined) return;
    this.timePollTimer = setInterval(() => this.reportCurrentTime(), TIME_POLL_INTERVAL_MS);
  }

  private stopTimePolling(): void {
    clearInterval(this.timePollTimer);
    this.timePollTimer = undefined;
  }

  private reportCurrentTime(): void {
    if (!this.player || this.status.kind === 'error') return;
    this.timeListeners.notify(Math.max(0, this.player.getCurrentTime()));
  }
}

/** Error codes from https://developers.google.com/youtube/iframe_api_reference#onError */
function youTubeErrorMessage(code: number): string {
  switch (code) {
    case 2:
      return 'This YouTube link is not valid.';
    case 5:
      return 'This video could not be played in the browser.';
    case 100:
      return 'This video was not found. It may have been removed or made private.';
    case 101:
    case 150:
      // YouTube also uses these codes for videos that don't exist or are unavailable.
      return "This video can't be played here. It may be unavailable, or its owner doesn't allow it to be played in other apps.";
    default:
      return `The video could not be played (YouTube error ${code}).`;
  }
}

function errorMessageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
