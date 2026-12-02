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

// The built-in "Danzarín" song sections: Intro 0–15, Part A 15–30, Part B 30–60, Part C 60–90.
// The fake player's track is 180 seconds long.

let dependencies: AppDependencies;
let player: FakeMediaPlayer;

beforeEach(async () => {
  Element.prototype.scrollIntoView = vi.fn();
  const fake = createFakePlayerRegistry();
  dependencies = await createTestDependencies({ playerRegistry: fake.playerRegistry });
  renderWithDependencies(TrackPage, { trackId: 'danzarin' }, dependencies);
  await screen.findByText('Fake media player');
  player = fake.players[0] as FakeMediaPlayer;
});

function bar() {
  return screen.getByRole('region', { name: 'Song sections' });
}

function chipNames() {
  return within(bar())
    .getAllByRole('button', { name: /, from / })
    .map((button) => button.textContent?.trim());
}

function currentChip() {
  return within(bar())
    .getAllByRole('button', { name: /, from / })
    .find((button) => button.getAttribute('aria-current') === 'true');
}

async function savedSongSections() {
  return (await dependencies.choreographyRepository.getChoreography('danzarin')).songSections;
}

async function openChipMenu(name: string) {
  await userEvent.click(within(bar()).getByRole('button', { name: `Actions for ${name}` }));
}

describe('song sections on the track page', () => {
  it('shows a chip per song section, highlighting the one playing', async () => {
    expect(chipNames()).toEqual(['Intro', 'Part A', 'Part B', 'Part C']);
    expect(currentChip()).toHaveTextContent('Intro');

    player.advanceTo(31);

    await vi.waitFor(() => expect(currentChip()).toHaveTextContent('Part B'));
  });

  it('jumps to a song section when its chip is pressed', async () => {
    await userEvent.click(within(bar()).getByRole('button', { name: 'Part B, from 0:30' }));
    expect(player.currentTime).toBe(30);
  });

  it('adds a song section at the playhead, ending at the end of the track', async () => {
    player.advanceTo(95);

    await userEvent.click(within(bar()).getByRole('button', { name: '+ Add section' }));
    const editor = screen.getByRole('dialog', { name: 'Add song section' });
    expect(within(editor).getByLabelText('Starts at')).toHaveValue('1:35.0');
    expect(within(editor).getByLabelText('Ends at')).toHaveValue('3:00.0');
    expect(within(editor).getByRole('button', { name: 'Add song section' })).toBeDisabled();
    await userEvent.type(within(editor).getByLabelText('Name'), 'Outro');
    await userEvent.click(within(editor).getByRole('button', { name: 'Add song section' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(chipNames()).toEqual(['Intro', 'Part A', 'Part B', 'Part C', 'Outro']);
    expect(
      screen.getByRole('listitem', { name: 'Song section: Outro' }), // its divider in the reel
    ).toBeInTheDocument();
    expect(await savedSongSections()).toContainEqual(
      expect.objectContaining({ name: 'Outro', start: 95, end: 180 }),
    );
  });

  it('refuses an overlapping song section, explaining why in the editor', async () => {
    player.advanceTo(20); // inside Part A

    await userEvent.click(within(bar()).getByRole('button', { name: '+ Add section' }));
    const editor = screen.getByRole('dialog', { name: 'Add song section' });
    await userEvent.type(within(editor).getByLabelText('Name'), 'Bridge');
    await userEvent.click(within(editor).getByRole('button', { name: 'Add song section' }));

    expect(within(editor).getByRole('alert')).toHaveTextContent(/overlap/);
    expect(chipNames()).not.toContain('Bridge');
    expect(await savedSongSections()).toHaveLength(4);
  });

  it('renames a song section and changes its times', async () => {
    await openChipMenu('Part B');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edit name and times' }));
    const editor = screen.getByRole('dialog', { name: 'Edit song section' });
    expect(within(editor).getByLabelText('Name')).toHaveValue('Part B');
    await userEvent.clear(within(editor).getByLabelText('Name'));
    await userEvent.type(within(editor).getByLabelText('Name'), 'Chorus');
    await userEvent.click(
      within(editor).getByRole('button', { name: 'Ends at: earlier by 1 second' }),
    );
    await userEvent.click(within(editor).getByRole('button', { name: 'Save' }));

    expect(chipNames()).toEqual(['Intro', 'Part A', 'Chorus', 'Part C']);
    expect(await savedSongSections()).toContainEqual(
      expect.objectContaining({ name: 'Chorus', start: 30, end: 59 }),
    );
  });

  it('sets a song section to start at the current time', async () => {
    player.advanceTo(33.04);

    await openChipMenu('Part B');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Set start to current time' }));

    expect(await savedSongSections()).toContainEqual(
      expect.objectContaining({ name: 'Part B', start: 33, end: 60 }),
    );
  });

  it('explains when setting the start would make sections overlap', async () => {
    player.advanceTo(40); // inside Part B

    await openChipMenu('Part C');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Set start to current time' }));

    expect(await within(bar()).findByRole('alert')).toHaveTextContent(/overlap/);
    expect(await savedSongSections()).toContainEqual(
      expect.objectContaining({ name: 'Part C', start: 60 }),
    );
  });

  it('deletes a song section, keeping its steps', async () => {
    const stepCount = (await dependencies.choreographyRepository.getChoreography('danzarin')).steps
      .length;

    await openChipMenu('Part A');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));

    expect(chipNames()).toEqual(['Intro', 'Part B', 'Part C']);
    const saved = await dependencies.choreographyRepository.getChoreography('danzarin');
    expect(saved.songSections.map((section) => section.name)).not.toContain('Part A');
    expect(saved.steps).toHaveLength(stepCount);
  });
});
