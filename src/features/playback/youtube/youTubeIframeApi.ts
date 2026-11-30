/**
 * The parts of YouTube's IFrame Player API that the app uses, and a loader for its script.
 * Reference: https://developers.google.com/youtube/iframe_api_reference
 * The types are written by hand (only what's used) so tests can provide a small stub.
 */

export interface YouTubeIframeApi {
  Player: new (element: HTMLElement, options: YouTubePlayerOptions) => YouTubeApiPlayer;
}

export interface YouTubePlayerOptions {
  videoId: string;
  width?: string;
  height?: string;
  playerVars?: Record<string, string | number>;
  events?: {
    onReady?: () => void;
    onStateChange?: (event: { data: number }) => void;
    onError?: (event: { data: number }) => void;
  };
}

export interface YouTubeApiPlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
  destroy(): void;
}

/** Values of the `data` field in onStateChange events. */
export const YouTubePlayerState = {
  unstarted: -1,
  ended: 0,
  playing: 1,
  paused: 2,
  buffering: 3,
  cued: 5,
} as const;

declare global {
  interface Window {
    YT?: YouTubeIframeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const SCRIPT_URL = 'https://www.youtube.com/iframe_api';
let apiPromise: Promise<YouTubeIframeApi> | undefined;

/** Loads YouTube's player script once and resolves when its API is ready to use. */
export function loadYouTubeIframeApi(): Promise<YouTubeIframeApi> {
  apiPromise ??= new Promise((resolve, reject) => {
    // YouTube's script calls this global function when the API is ready.
    window.onYouTubeIframeAPIReady = () => {
      if (window.YT) resolve(window.YT);
      else reject(new Error('YouTube player API did not load'));
    };

    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onerror = () => {
      apiPromise = undefined; // allow a retry, e.g. after the connection comes back
      reject(new Error('Could not load the YouTube player. Check your internet connection.'));
    };
    document.head.append(script);
  });
  return apiPromise;
}
