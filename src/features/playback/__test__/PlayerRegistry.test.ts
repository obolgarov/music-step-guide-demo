import { describe, expect, it } from 'vitest';
import { FakeMediaPlayer } from '@/test-support/FakeMediaPlayer';
import type { TrackSourceAdapter } from '../MediaPlayer';
import { createPlayerRegistry, PlayerRegistry } from '../PlayerRegistry';
import { youTubeAdapter } from '../youtube/youTubeAdapter';
import { YouTubePlayer } from '../youtube/YouTubePlayer';

const youTubeLink = 'https://youtu.be/TW9d8vYrVFQ';

describe('PlayerRegistry', () => {
  it('turns a link into a track source using the first adapter that recognises it', () => {
    const neverMatches: TrackSourceAdapter = {
      kind: 'youtube',
      parseLink: () => undefined,
      lookUpTrack: async () => ({ kind: 'unknown' }),
      createPlayer: () => new FakeMediaPlayer(),
    };
    const registry = new PlayerRegistry([neverMatches, youTubeAdapter]);

    expect(registry.parseLink(`  ${youTubeLink} `)).toEqual({
      kind: 'youtube',
      videoId: 'TW9d8vYrVFQ',
    });
  });

  it('returns undefined for links no adapter recognises', () => {
    expect(createPlayerRegistry().parseLink('https://example.com/song.mp3')).toBeUndefined();
  });

  it('creates the player for a track source kind', () => {
    const player = createPlayerRegistry().createPlayer({ kind: 'youtube', videoId: 'abc' });
    expect(player).toBeInstanceOf(YouTubePlayer);
  });

  it('looks up a track source with the adapter for its kind', async () => {
    const registry = new PlayerRegistry([
      {
        kind: 'youtube',
        parseLink: () => undefined,
        lookUpTrack: async () => ({ kind: 'found', title: 'Song' }),
        createPlayer: () => new FakeMediaPlayer(),
      },
    ]);

    expect(await registry.lookUpTrack({ kind: 'youtube', videoId: 'abc' })).toEqual({
      kind: 'found',
      title: 'Song',
    });
  });

  it('fails clearly when no adapter supports a kind', () => {
    expect(() => new PlayerRegistry([]).createPlayer({ kind: 'youtube', videoId: 'abc' })).toThrow(
      'No player for track source kind "youtube"',
    );
  });
});
