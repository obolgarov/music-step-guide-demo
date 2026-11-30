import { describe, expect, it } from 'vitest';
import { seconds } from '@/domain/shared';
import { FakeMediaPlayer } from '@/test-support/FakeMediaPlayer';
import { Playback } from '../Playback.svelte';

const source = { kind: 'youtube', videoId: 'TW9d8vYrVFQ' } as const;

async function mountedPlayback() {
  const player = new FakeMediaPlayer(seconds(200));
  const playback = new Playback(player, source);
  await playback.mount(document.createElement('div'));
  return { player, playback };
}

describe('Playback', () => {
  it('starts loading, at time 0, without a known duration', () => {
    const playback = new Playback(new FakeMediaPlayer(), source);

    expect(playback.status).toEqual({ kind: 'loading' });
    expect(playback.currentTime).toBe(0);
    expect(playback.duration).toBeUndefined();
    expect(playback.isPlaying).toBe(false);
  });

  it('mounts the player with its track source', async () => {
    const { player } = await mountedPlayback();
    expect(player.mountedSource).toEqual(source);
  });

  it('becomes paused with a known duration once the player is ready', async () => {
    const { playback } = await mountedPlayback();

    expect(playback.status).toEqual({ kind: 'paused' });
    expect(playback.duration).toBe(200);
  });

  it('plays, pauses and toggles', async () => {
    const { playback } = await mountedPlayback();

    playback.play();
    expect(playback.isPlaying).toBe(true);

    playback.togglePlay();
    expect(playback.status).toEqual({ kind: 'paused' });

    playback.togglePlay();
    expect(playback.isPlaying).toBe(true);
  });

  it('follows the player as time passes', async () => {
    const { player, playback } = await mountedPlayback();

    player.advanceTo(12.5);

    expect(playback.currentTime).toBe(12.5);
  });

  it('moves the playhead when seeking', async () => {
    const { playback } = await mountedPlayback();

    playback.seekTo(seconds(42));

    expect(playback.currentTime).toBe(42);
  });

  it('reports player errors', async () => {
    const { player, playback } = await mountedPlayback();

    player.fail('Video unavailable');

    expect(playback.status).toEqual({ kind: 'error', message: 'Video unavailable' });
  });

  it('destroys the player and stops following it', async () => {
    const { player, playback } = await mountedPlayback();

    playback.destroy();
    player.advanceTo(30);

    expect(player.isDestroyed).toBe(true);
    expect(playback.currentTime).toBe(0);
  });
});
