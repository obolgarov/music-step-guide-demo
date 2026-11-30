import type { TrackSource } from '@/domain/media';
import type { MediaPlayer, TrackSourceAdapter } from './MediaPlayer';
import { youTubeAdapter } from './youtube/youTubeAdapter';

/**
 * The supported kinds of track source. Supporting a new kind means writing one adapter and adding
 * it in `createPlayerRegistry`; nothing else changes.
 */
export class PlayerRegistry {
  constructor(private readonly adapters: readonly TrackSourceAdapter[]) {}

  /** Turns a pasted link into a track source, using the first adapter that recognises it. */
  parseLink(link: string): TrackSource | undefined {
    for (const adapter of this.adapters) {
      const source = adapter.parseLink(link.trim());
      if (source) return source;
    }
    return undefined;
  }

  createPlayer(source: TrackSource): MediaPlayer {
    const adapter = this.adapters.find((candidate) => candidate.kind === source.kind);
    if (!adapter) throw new Error(`No player for track source kind "${source.kind}"`);
    return adapter.createPlayer();
  }
}

export function createPlayerRegistry(): PlayerRegistry {
  return new PlayerRegistry([youTubeAdapter]);
}
