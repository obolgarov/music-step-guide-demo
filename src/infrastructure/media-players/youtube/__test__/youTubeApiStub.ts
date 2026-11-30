import type { YouTubeApiPlayer, YouTubeIframeApi, YouTubePlayerOptions } from '../youTubeIframeApi';

/** A stand-in for one YouTube IFrame player, controlled by the test. */
export class StubYouTubePlayer implements YouTubeApiPlayer {
  currentTime = 0;
  duration = 0;
  readonly calls: string[] = [];

  constructor(
    readonly element: HTMLElement,
    readonly options: YouTubePlayerOptions,
  ) {}

  playVideo(): void {
    this.calls.push('playVideo');
  }
  pauseVideo(): void {
    this.calls.push('pauseVideo');
  }
  seekTo(seconds: number, allowSeekAhead: boolean): void {
    this.calls.push(`seekTo(${seconds}, ${allowSeekAhead})`);
    this.currentTime = seconds;
  }
  getCurrentTime(): number {
    return this.currentTime;
  }
  getDuration(): number {
    return this.duration;
  }
  destroy(): void {
    this.calls.push('destroy');
  }

  // --- Simulate events from YouTube ---
  becomeReady(): void {
    this.options.events?.onReady?.();
  }
  changeState(state: number): void {
    this.options.events?.onStateChange?.({ data: state });
  }
  failWith(errorCode: number): void {
    this.options.events?.onError?.({ data: errorCode });
  }
}

/** A stand-in for YouTube's API. `players` holds every player created through it. */
export function createYouTubeApiStub(): { api: YouTubeIframeApi; players: StubYouTubePlayer[] } {
  const players: StubYouTubePlayer[] = [];
  const api: YouTubeIframeApi = {
    Player: class {
      constructor(element: HTMLElement, options: YouTubePlayerOptions) {
        const player = new StubYouTubePlayer(element, options);
        players.push(player);
        return player;
      }
    } as unknown as YouTubeIframeApi['Player'],
  };
  return { api, players };
}
