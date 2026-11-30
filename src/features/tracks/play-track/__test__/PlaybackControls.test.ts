import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FakeMediaPlayer } from '@/test-support/FakeMediaPlayer';
import { Playback } from '../Playback.svelte';
import PlaybackControls from '../PlaybackControls.svelte';

const source = { kind: 'youtube', videoId: 'abc' } as const;

async function renderControls(markers: number[] = []) {
  const player = new FakeMediaPlayer(200);
  const playback = new Playback(player, source);
  render(PlaybackControls, { props: { playback, markers } });
  return { player, playback };
}

describe('PlaybackControls', () => {
  it('is disabled until the player is ready', async () => {
    await renderControls();

    expect(screen.getByRole('button', { name: 'Play' })).toBeDisabled();
    expect(screen.getByRole('slider', { name: 'Playback position' })).toBeDisabled();
  });

  it('plays and pauses, and shows the time', async () => {
    const { player, playback } = await renderControls();
    await playback.mount(document.createElement('div'));

    await userEvent.click(await screen.findByRole('button', { name: 'Play' }));
    expect(player.status).toEqual({ kind: 'playing' });

    player.advanceTo(42);
    expect(await screen.findByText('0:42 / 3:20')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(player.status).toEqual({ kind: 'paused' });
  });

  it('shows a marker for each given time', async () => {
    const { playback } = await renderControls([10, 50, 150]);
    await playback.mount(document.createElement('div'));

    await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Play' })).toBeEnabled());
    expect(document.querySelectorAll('.marker')).toHaveLength(3);
  });
});
