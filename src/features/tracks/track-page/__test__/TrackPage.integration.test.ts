import { screen, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakePlayerRegistry, type FakeMediaPlayer } from '@/test-support/FakeMediaPlayer';
import {
  createTestDependencies,
  renderWithDependencies,
} from '@/test-support/renderWithDependencies';
import TrackPage from '../TrackPage.svelte';

// The built-in "Sky High" choreography starts: Step Touch 1.9, Step Touch 5.6, Grapevine 9.4,
// Grapevine 13.1, Box Step 16.9, Rock Step 24.4, an unnamed step at 28.1, Kick Ball Change 30.0…
// Its song sections: Intro 0, Build-up 15, Drop 30, Breakdown 60.

async function renderTrackPage(trackId = 'sky-high') {
  const { playerRegistry, players } = createFakePlayerRegistry();
  const dependencies = await createTestDependencies({ playerRegistry });
  renderWithDependencies(TrackPage, { trackId }, dependencies);
  return { players };
}

/** Renders the Sky High page and waits until its (fake) player is ready. */
async function renderReadyTrackPage() {
  const { players } = await renderTrackPage();
  await screen.findByText('Fake media player');
  return { player: players[0] as FakeMediaPlayer };
}

function reel() {
  return screen.getByRole('region', { name: 'Steps' });
}

function activeCard() {
  return within(reel())
    .getAllByRole('button')
    .find((button) => button.getAttribute('aria-current') === 'step');
}

describe('TrackPage', () => {
  let scrollIntoView: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    // jsdom doesn't lay out pages, so record scrolling instead of doing it.
    scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView as unknown as Element['scrollIntoView'];
  });

  it("shows the track's title, player and step reel", async () => {
    await renderReadyTrackPage();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Elektronomia – Sky High' }),
    ).toBeVisible();
    expect(within(reel()).getByRole('button', { name: 'Grapevine at 0:09' })).toBeInTheDocument();
    expect(
      within(reel()).getByRole('button', { name: 'Unnamed step at 0:28' }),
    ).toBeInTheDocument();
  });

  it('shows song section dividers between the cards', async () => {
    await renderReadyTrackPage();

    const dividers = within(reel()).getAllByRole('listitem', { name: /^Song section:/ });
    expect(dividers.map((divider) => divider.textContent?.trim())).toEqual([
      'Intro',
      'Build-up',
      'Drop',
      'Breakdown',
    ]);
  });

  it('follows the playback: active step, next step with a countdown, and an announcement', async () => {
    const { player } = await renderReadyTrackPage();

    player.advanceTo(10);

    await vi.waitFor(() => expect(activeCard()).toHaveAccessibleName('Grapevine at 0:09, now'));
    expect(within(reel()).getByRole('button', { name: 'Grapevine at 0:13' })).toHaveTextContent(
      'in 4s',
    );
    expect(screen.getByText('Now: Grapevine')).toBeInTheDocument();

    player.advanceTo(17);
    await vi.waitFor(() => expect(activeCard()).toHaveAccessibleName('Box Step at 0:16, now'));
  });

  it('keeps the current card in view while following', async () => {
    const { player } = await renderReadyTrackPage();
    scrollIntoView.mockClear();

    player.advanceTo(10);

    await vi.waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    const scrolledCard = scrollIntoView.mock.contexts.at(-1) as HTMLElement;
    expect(scrolledCard).toHaveAccessibleName('Grapevine at 0:09, now');
  });

  it('stops following when the user scrolls the reel, until "Back to current step"', async () => {
    const { player } = await renderReadyTrackPage();

    reel().dispatchEvent(new WheelEvent('wheel', { bubbles: true }));
    scrollIntoView.mockClear();
    player.advanceTo(17);
    await vi.waitFor(() => expect(activeCard()).toHaveAccessibleName('Box Step at 0:16, now'));
    expect(scrollIntoView).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Back to current step' }));

    expect(scrollIntoView).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Back to current step' })).not.toBeInTheDocument();
  });

  it('jumps to a step when its card is pressed, staying paused', async () => {
    const { player } = await renderReadyTrackPage();

    await userEvent.click(within(reel()).getByRole('button', { name: 'Box Step at 0:16' }));

    expect(player.currentTime).toBe(16.9);
    expect(player.status).toEqual({ kind: 'paused' });
    await vi.waitFor(() => expect(activeCard()).toHaveAccessibleName('Box Step at 0:16, now'));
  });

  it('shows a tick on the seek bar for each step', async () => {
    await renderReadyTrackPage();
    const stepCount = within(reel())
      .getAllByRole('button')
      .filter((button) => button.dataset.stepId).length;

    expect(document.querySelectorAll('.seek-bar .marker')).toHaveLength(stepCount);
  });

  it('says when a track has no steps yet', async () => {
    const dependencies = await createTestDependencies();
    const track = await dependencies.trackRepository.addTrack({
      title: 'Empty song',
      source: { kind: 'youtube', videoId: 'abc' },
    });

    renderWithDependencies(TrackPage, { trackId: track.id }, dependencies);

    expect(await screen.findByText('No steps in this track yet.')).toBeInTheDocument();
  });

  it('says when the track does not exist, with a way back', async () => {
    await renderTrackPage('missing');

    expect(await screen.findByRole('heading', { name: 'Track not found' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Back to your tracks' })).toHaveAttribute('href', '#/');
  });
});
