import { screen, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AppDependencies } from '@/app/createDependencies';
import { createFakePlayerRegistry, type FakeMediaPlayer } from '@/test-support/FakeMediaPlayer';
import {
  createTestDependencies,
  renderWithDependencies,
} from '@/test-support/renderWithDependencies';
import TrackPage from '../TrackPage.svelte';

// The built-in "Danzarín" choreography starts: Caminata 1.9, Caminata 5.6, Salida 9.4,
// Salida 13.1, Ocho adelante 16.9, Cadencia 24.4, an unnamed step at 28.1, Boleo 30.0…

let dependencies: AppDependencies;
let player: FakeMediaPlayer;

async function renderTrackPage(trackId: string) {
  const fake = createFakePlayerRegistry();
  dependencies = await createTestDependencies({ playerRegistry: fake.playerRegistry });
  renderWithDependencies(TrackPage, { trackId }, dependencies);
  await screen.findByText('Fake media player');
  player = fake.players[0] as FakeMediaPlayer;
}

async function savedSteps(trackId: string) {
  return (await dependencies.choreographyRepository.getChoreography(trackId)).steps;
}

function reel() {
  return screen.getByRole('region', { name: 'Steps' });
}

async function openStepMenu(stepName: string) {
  await userEvent.click(within(reel()).getByRole('button', { name: `Actions for ${stepName}` }));
}

describe('editing steps on the track page', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('adds a step at the playhead, with a dance step and a note', async () => {
    await renderTrackPage('danzarin');
    player.advanceTo(40.26);

    await userEvent.click(
      await within(reel()).findByRole('button', { name: '+ Add step at 0:40' }),
    );
    const editor = screen.getByRole('dialog', { name: 'Add step' });
    expect(within(editor).getByLabelText('Starts at')).toHaveValue('0:40.3');
    await userEvent.click(within(editor).getByRole('radio', { name: 'Giro' }));
    await userEvent.type(within(editor).getByLabelText('Note (optional)'), 'Face the window');
    await userEvent.click(within(editor).getByRole('button', { name: 'Add step' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(within(reel()).getByRole('button', { name: 'Giro at 0:40' })).toBeInTheDocument();
    expect(await savedSteps('danzarin')).toContainEqual(
      expect.objectContaining({ at: 40.3, danceStepId: 'giro', note: 'Face the window' }),
    );
  });

  it('adds an unnamed step by choosing "No step"', async () => {
    await renderTrackPage('danzarin');
    player.advanceTo(50);

    await userEvent.click(within(reel()).getByRole('button', { name: /^\+ Add step at/ }));
    await userEvent.click(screen.getByRole('radio', { name: 'No step (unnamed)' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add step' }));

    expect(
      within(reel()).getByRole('button', { name: 'Unnamed step at 0:50, now' }),
    ).toBeInTheDocument();
  });

  it('edits a step: a different dance step and a nudged time', async () => {
    await renderTrackPage('danzarin');

    await openStepMenu('Ocho adelante at 0:16');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edit this step' }));
    const editor = screen.getByRole('dialog', { name: 'Edit step' });
    expect(within(editor).getByRole('radio', { name: 'Ocho adelante' })).toBeChecked();
    await userEvent.click(within(editor).getByRole('radio', { name: 'Cruzada' }));
    await userEvent.click(
      within(editor).getByRole('button', { name: 'Starts at: later by 1 second' }),
    );
    await userEvent.click(within(editor).getByRole('button', { name: 'Save' }));

    expect(within(reel()).getByRole('button', { name: 'Cruzada at 0:17' })).toBeInTheDocument();
    expect(
      within(reel()).queryByRole('button', { name: 'Ocho adelante at 0:16' }),
    ).not.toBeInTheDocument();
    expect(await savedSteps('danzarin')).toContainEqual(
      expect.objectContaining({ at: 17.9, danceStepId: 'cruzada' }),
    );
  });

  it('uses the current time in the editor', async () => {
    await renderTrackPage('danzarin');
    player.advanceTo(21.04);

    await openStepMenu('Ocho adelante at 0:16');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edit this step' }));
    await userEvent.click(screen.getByRole('button', { name: 'Use current time (0:21.0)' }));

    expect(screen.getByLabelText('Starts at')).toHaveValue('0:21.0');
  });

  it('cancels editing without changes', async () => {
    await renderTrackPage('danzarin');

    await openStepMenu('Ocho adelante at 0:16');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edit this step' }));
    await userEvent.click(screen.getByRole('radio', { name: 'Cruzada' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      within(reel()).getByRole('button', { name: 'Ocho adelante at 0:16' }),
    ).toBeInTheDocument();
  });

  it('moves a step to the current time', async () => {
    await renderTrackPage('danzarin');
    player.advanceTo(19.5);

    await openStepMenu('Ocho adelante at 0:16');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Move to current time' }));

    expect(
      await within(reel()).findByRole('button', { name: /^Ocho adelante at 0:19/ }),
    ).toBeVisible();
    expect(await savedSteps('danzarin')).toContainEqual(
      expect.objectContaining({ at: 19.5, danceStepId: 'ocho-adelante' }),
    );
  });

  it('adds a step after another, halfway to the next one', async () => {
    await renderTrackPage('danzarin');

    await openStepMenu('Ocho adelante at 0:16');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Add step after' }));

    // Ocho adelante 16.9, Cadencia 24.4 → halfway is 20.65, shown to the tenth.
    expect(screen.getByLabelText('Starts at')).toHaveValue('0:20.7');
  });

  it('deletes a step', async () => {
    await renderTrackPage('danzarin');

    await openStepMenu('Cadencia at 0:24');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));

    expect(
      within(reel()).queryByRole('button', { name: 'Cadencia at 0:24' }),
    ).not.toBeInTheDocument();
    expect((await savedSteps('danzarin')).map((step) => step.danceStepId)).not.toContain(
      'cadencia',
    );
  });

  it('jumps to a step from its menu', async () => {
    await renderTrackPage('danzarin');

    await openStepMenu('Cadencia at 0:24');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Jump here' }));

    expect(player.currentTime).toBe(24.4);
  });

  describe('resetting a built-in track to its default steps', () => {
    it('is offered once the steps have been changed, and brings the default back', async () => {
      await renderTrackPage('danzarin');
      const trackMenu = 'Actions for Sexteto Mayor – Danzarín';
      expect(screen.queryByRole('button', { name: trackMenu })).not.toBeInTheDocument();

      await openStepMenu('Cadencia at 0:24');
      await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
      await userEvent.click(screen.getByRole('button', { name: trackMenu }));
      await userEvent.click(screen.getByRole('menuitem', { name: 'Reset to default' }));
      expect(screen.getByText(/Your changes to this track's steps will be lost/)).toBeVisible();
      await userEvent.click(screen.getByRole('button', { name: 'Reset' }));

      expect(await within(reel()).findByRole('button', { name: 'Cadencia at 0:24' })).toBeVisible();
      expect(screen.queryByRole('button', { name: trackMenu })).not.toBeInTheDocument();
      expect(await dependencies.choreographyRepository.hasOverride('danzarin')).toBe(false);
    });

    it('is never offered for a track the user added', async () => {
      const fake = createFakePlayerRegistry();
      dependencies = await createTestDependencies({ playerRegistry: fake.playerRegistry });
      const track = await dependencies.trackRepository.addTrack({
        title: 'My song',
        source: { kind: 'youtube', videoId: 'abc' },
      });
      renderWithDependencies(TrackPage, { trackId: track.id }, dependencies);
      await screen.findByText('Fake media player');

      await userEvent.click(within(reel()).getByRole('button', { name: /^\+ Add step at/ }));
      await userEvent.click(screen.getByRole('button', { name: 'Add step' }));

      expect(
        await within(reel()).findByRole('button', { name: 'Unnamed step at 0:00, now' }),
      ).toBeVisible();
      expect(screen.queryByRole('button', { name: 'Actions for My song' })).not.toBeInTheDocument();
    });
  });
});
