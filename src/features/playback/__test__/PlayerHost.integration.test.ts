import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { createFakePlayerRegistry, FakeMediaPlayer } from '@/test-support/FakeMediaPlayer';
import { Playback } from '../Playback.svelte';
import PlayerHost from '../PlayerHost.svelte';

const source = { kind: 'youtube', videoId: 'TW9d8vYrVFQ' } as const;

/** A playback whose player was created by a (fake) player registry, like the app does. */
function createPlayback() {
  const { playerRegistry, players } = createFakePlayerRegistry();
  const playback = new Playback(playerRegistry.createPlayer(source), source);
  return { playback, player: players[0] as FakeMediaPlayer };
}

describe('PlayerHost', () => {
  it('mounts the player for the track source on the page', async () => {
    const { playback, player } = createPlayback();

    render(PlayerHost, { props: { playback } });

    expect(await screen.findByText('Fake media player')).toBeInTheDocument();
    expect(player.mountedSource).toEqual(source);
  });

  it('shows a loading message until the player is ready', () => {
    const playback = new Playback(new NeverReadyPlayer(), source);

    render(PlayerHost, { props: { playback } });

    expect(screen.getByText('Loading the player…')).toBeInTheDocument();
  });

  it('shows the error when the player cannot play', async () => {
    const { playback, player } = createPlayback();
    render(PlayerHost, { props: { playback } });
    await screen.findByText('Fake media player');

    player.fail('The owner of this video does not allow it to be played in other apps.');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The owner of this video does not allow it to be played in other apps.',
    );
  });

  it('destroys the player when removed from the page', async () => {
    const { playback, player } = createPlayback();
    const { unmount } = render(PlayerHost, { props: { playback } });
    await screen.findByText('Fake media player');

    unmount();

    expect(player.isDestroyed).toBe(true);
  });
});

/** A player that never finishes loading. */
class NeverReadyPlayer extends FakeMediaPlayer {
  override mount(): Promise<void> {
    return new Promise(() => {});
  }
}
