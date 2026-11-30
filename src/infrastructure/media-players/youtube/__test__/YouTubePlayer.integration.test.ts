import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PlaybackStatus } from '../../MediaPlayer';
import { YouTubePlayerState } from '../youTubeIframeApi';
import { TIME_POLL_INTERVAL_MS, YouTubePlayer } from '../YouTubePlayer';
import { createYouTubeApiStub, type StubYouTubePlayer } from './youTubeApiStub';

const source = { kind: 'youtube', videoId: 'TW9d8vYrVFQ' } as const;

/** Mounts a YouTubePlayer on the API stub and makes the stub player ready. */
async function mountReadyPlayer() {
  const { api, players } = createYouTubeApiStub();
  const player = new YouTubePlayer(() => Promise.resolve(api));
  const statuses: PlaybackStatus[] = [];
  const times: number[] = [];
  player.onStatusChange((status) => statuses.push(status));
  player.onTimeChange((time) => times.push(time));

  const container = document.createElement('div');
  const mounted = player.mount(container, source);
  await vi.waitFor(() => expect(players).toHaveLength(1));
  const stub = players[0] as StubYouTubePlayer;
  stub.becomeReady();
  await mounted;

  return { player, stub, container, statuses, times };
}

describe('YouTubePlayer (against a stub of the YouTube IFrame API)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('creates the YouTube player for the video inside a child of the container', async () => {
    const { stub, container } = await mountReadyPlayer();

    expect(stub.options.videoId).toBe('TW9d8vYrVFQ');
    expect(stub.element.parentElement).toBe(container);
  });

  it('is paused once YouTube reports it is ready', async () => {
    const { statuses } = await mountReadyPlayer();
    expect(statuses.at(-1)).toEqual({ kind: 'paused' });
  });

  it('ignores play, pause and seek until YouTube reports the player is ready', async () => {
    const { api, players } = createYouTubeApiStub();
    const player = new YouTubePlayer(() => Promise.resolve(api));
    void player.mount(document.createElement('div'), source);
    await vi.waitFor(() => expect(players).toHaveLength(1));

    player.play();
    player.pause();
    player.seekTo(5);

    expect(players[0]?.calls).toEqual([]);
  });

  it('destroys the YouTube player once ready if it was removed while loading', async () => {
    const { api, players } = createYouTubeApiStub();
    const player = new YouTubePlayer(() => Promise.resolve(api));
    const mounted = player.mount(document.createElement('div'), source);
    await vi.waitFor(() => expect(players).toHaveLength(1));

    player.destroy();
    players[0]?.becomeReady();
    await mounted;

    expect(players[0]?.calls).toEqual(['destroy']);
  });

  it('passes play, pause and seek on to YouTube', async () => {
    const { player, stub } = await mountReadyPlayer();

    player.play();
    stub.changeState(YouTubePlayerState.playing);
    player.seekTo(12.5);
    player.pause();

    expect(stub.calls).toEqual(['playVideo', 'seekTo(12.5, true)', 'pauseVideo']);
  });

  it('stays paused when seeking while not playing (YouTube would start a cued video)', async () => {
    const { player, stub } = await mountReadyPlayer();

    player.seekTo(30);

    expect(stub.calls).toEqual(['seekTo(30, true)', 'pauseVideo']);
  });

  it('translates YouTube player states into playback statuses', async () => {
    const { stub, statuses } = await mountReadyPlayer();

    stub.changeState(YouTubePlayerState.playing);
    stub.changeState(YouTubePlayerState.buffering); // ignored: still playing
    stub.changeState(YouTubePlayerState.paused);
    stub.changeState(YouTubePlayerState.ended);

    expect(statuses.slice(1)).toEqual([{ kind: 'playing' }, { kind: 'paused' }, { kind: 'ended' }]);
  });

  it('reports a status only when it changes (YouTube repeats states, e.g. after a seek)', async () => {
    const { stub, statuses } = await mountReadyPlayer();

    stub.changeState(YouTubePlayerState.cued); // still paused
    stub.changeState(YouTubePlayerState.playing);
    stub.changeState(YouTubePlayerState.playing);

    expect(statuses).toEqual([{ kind: 'paused' }, { kind: 'playing' }]);
  });

  it('reports the current time 10 times per second while playing, and stops when paused', async () => {
    const { stub, times } = await mountReadyPlayer();
    stub.changeState(YouTubePlayerState.playing);
    times.length = 0;

    stub.currentTime = 1.1;
    vi.advanceTimersByTime(TIME_POLL_INTERVAL_MS);
    stub.currentTime = 1.2;
    vi.advanceTimersByTime(TIME_POLL_INTERVAL_MS);
    expect(times).toEqual([1.1, 1.2]);

    stub.currentTime = 1.25;
    stub.changeState(YouTubePlayerState.paused);
    vi.advanceTimersByTime(TIME_POLL_INTERVAL_MS * 5);
    expect(times).toEqual([1.1, 1.2, 1.25]); // the time at pausing, then no more
  });

  it('reports the new time straight away after seeking, even while paused', async () => {
    const { player, times } = await mountReadyPlayer();
    times.length = 0;

    player.seekTo(30);

    expect(times).toEqual([30]);
  });

  it('reports the duration once YouTube knows it', async () => {
    const { player, stub } = await mountReadyPlayer();
    expect(player.getDuration()).toBeUndefined();

    stub.duration = 215.4;
    expect(player.getDuration()).toBe(215.4);
  });

  it('reports a readable error when YouTube refuses to play the video', async () => {
    const { stub, statuses } = await mountReadyPlayer();

    stub.failWith(150);

    expect(statuses.at(-1)).toEqual({
      kind: 'error',
      message:
        "This video can't be played here. It may be unavailable, or its owner doesn't allow it to be played in other apps.",
    });
  });

  it('reports an error when the YouTube script cannot be loaded', async () => {
    const player = new YouTubePlayer(() => Promise.reject(new Error('Offline')));
    const statuses: PlaybackStatus[] = [];
    player.onStatusChange((status) => statuses.push(status));

    await player.mount(document.createElement('div'), source);

    expect(statuses).toEqual([{ kind: 'error', message: 'Offline' }]);
  });

  it('destroys the YouTube player and stops reporting', async () => {
    const { player, stub, times } = await mountReadyPlayer();
    stub.changeState(YouTubePlayerState.playing);
    times.length = 0;

    player.destroy();
    vi.advanceTimersByTime(TIME_POLL_INTERVAL_MS * 5);

    expect(stub.calls).toContain('destroy');
    expect(times).toEqual([]);
  });
});
