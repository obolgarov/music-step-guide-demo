import { screen, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { AppDependencies } from '@/app/dependencies';
import { Choreography } from '@/domain/choreography';
import type { TrackId, TrackSource } from '@/domain/media';
import { seconds } from '@/domain/shared';
import type { TrackLookupResult } from '@/features/playback';
import { createFakePlayerRegistry } from '@/test-support/FakeMediaPlayer';
import {
  createTestDependencies,
  renderWithDependencies,
} from '@/test-support/renderWithDependencies';
import TrackLibraryPage from '../TrackLibraryPage.svelte';

const youTubeLink = 'https://www.youtube.com/watch?v=TW9d8vYrVFQ';

async function renderLibrary(
  lookUpTrack?: (source: TrackSource) => Promise<TrackLookupResult>,
): Promise<AppDependencies> {
  const dependencies = await createTestDependencies({
    playerRegistry: createFakePlayerRegistry({ lookUpTrack }).playerRegistry,
  });
  renderWithDependencies(TrackLibraryPage, {}, dependencies);
  await screen.findByRole('link', { name: 'Elektronomia – Sky High' });
  return dependencies;
}

function section(name: string) {
  return screen.getByRole('region', { name });
}

async function addTrackByLink(link: string) {
  await userEvent.type(screen.getByLabelText('YouTube link'), link);
  await screen.findByLabelText('Title');
}

describe('TrackLibraryPage', () => {
  it('starts with the built-in tracks in the track list, each linking to its track page', async () => {
    await renderLibrary();

    const trackLinks = within(section('Your tracks')).getAllByRole('link');
    expect(trackLinks.map((link) => link.textContent)).toEqual([
      'Elektronomia – Sky High',
      'Janji – Heroes Tonight (feat. Johnning)',
      'Cartoon, Jéja – On & On (feat. Daniel Levi)',
    ]);
    expect(trackLinks[0]).toHaveAttribute('href', '#/track/sky-high');
  });

  it('lets a built-in track be renamed but not deleted', async () => {
    const dependencies = await renderLibrary();

    await userEvent.click(
      screen.getByRole('button', { name: 'Actions for Elektronomia – Sky High' }),
    );
    expect(screen.queryByRole('menuitem', { name: 'Delete' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Rename' }));
    const titleInput = screen.getByLabelText('New title for Elektronomia – Sky High');
    await userEvent.clear(titleInput);
    await userEvent.type(titleInput, 'Warm-up song{Enter}');

    expect(await screen.findByRole('link', { name: 'Warm-up song' })).toHaveAttribute(
      'href',
      '#/track/sky-high',
    );
    expect((await dependencies.trackRepository.findTrack('sky-high' as TrackId))?.title).toBe(
      'Warm-up song',
    );
  });

  describe('adding a YouTube link', () => {
    it('fills in the title found for the video, and adds the track', async () => {
      const dependencies = await renderLibrary(async () => ({ kind: 'found', title: 'Sky High' }));

      await addTrackByLink(youTubeLink);
      expect(screen.getByLabelText('Title')).toHaveValue('Sky High');
      await userEvent.click(screen.getByRole('button', { name: 'Add track' }));

      const card = await within(section('Your tracks')).findByRole('link', { name: 'Sky High' });
      expect(card.getAttribute('href')).toMatch(/^#\/track\/.+/);
      const trackLinks = within(section('Your tracks')).getAllByRole('link');
      expect(trackLinks.at(-1)).toBe(card); // added after the built-in tracks
      expect(screen.getByText(/Added “Sky High”/)).toBeInTheDocument();
      expect(screen.getByLabelText('YouTube link')).toHaveValue('');

      const saved = (await dependencies.trackRepository.listTracks()).filter(
        (track) => track.origin === 'user',
      );
      expect(saved).toMatchObject([
        { title: 'Sky High', source: { kind: 'youtube', videoId: 'TW9d8vYrVFQ' } },
      ]);
    });

    it('lets the user change the title before adding', async () => {
      await renderLibrary();

      await addTrackByLink(youTubeLink);
      await userEvent.clear(screen.getByLabelText('Title'));
      await userEvent.type(screen.getByLabelText('Title'), 'My practice song');
      await userEvent.click(screen.getByRole('button', { name: 'Add track' }));

      expect(
        await within(section('Your tracks')).findByRole('link', { name: 'My practice song' }),
      ).toBeInTheDocument();
    });

    it('explains when the link is not a YouTube video link', async () => {
      await renderLibrary();

      await userEvent.type(screen.getByLabelText('YouTube link'), 'https://example.com/song');

      expect(screen.getByText(/This isn't a YouTube video link/)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Add track' })).toBeDisabled();
    });

    it('refuses a video that cannot be played, with the reason', async () => {
      await renderLibrary(async () => ({
        kind: 'unavailable',
        reason: "The owner of this video doesn't allow it to be played in other apps.",
      }));

      await userEvent.type(screen.getByLabelText('YouTube link'), youTubeLink);

      expect(await screen.findByText(/doesn't allow it to be played/)).toBeInTheDocument();
      expect(screen.queryByLabelText('Title')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Add track' })).toBeDisabled();
    });

    it('allows adding with a typed title when the video cannot be checked', async () => {
      await renderLibrary(async () => ({ kind: 'unknown' }));

      await addTrackByLink(youTubeLink);
      expect(screen.getByText(/couldn't be checked right now/)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Add track' })).toBeDisabled();

      await userEvent.type(screen.getByLabelText('Title'), 'Offline song');
      await userEvent.click(screen.getByRole('button', { name: 'Add track' }));

      expect(
        await within(section('Your tracks')).findByRole('link', { name: 'Offline song' }),
      ).toBeInTheDocument();
    });
  });

  describe('changing an added track', () => {
    async function renderWithUserTrack() {
      const dependencies = await createTestDependencies();
      const track = await dependencies.trackRepository.addTrack({
        title: 'My song',
        source: { kind: 'youtube', videoId: 'TW9d8vYrVFQ' },
      });
      renderWithDependencies(TrackLibraryPage, {}, dependencies);
      await screen.findByRole('link', { name: 'My song' });
      return { dependencies, track };
    }

    it('renames the track from its menu', async () => {
      const { dependencies, track } = await renderWithUserTrack();

      await userEvent.click(screen.getByRole('button', { name: 'Actions for My song' }));
      await userEvent.click(screen.getByRole('menuitem', { name: 'Rename' }));
      const titleInput = screen.getByLabelText('New title for My song');
      expect(titleInput).toHaveFocus();
      await userEvent.clear(titleInput);
      await userEvent.type(titleInput, 'Renamed song{Enter}');

      expect(await screen.findByRole('link', { name: 'Renamed song' })).toBeInTheDocument();
      expect((await dependencies.trackRepository.findTrack(track.id))?.title).toBe('Renamed song');
    });

    it('does not save an empty title, and can cancel renaming', async () => {
      await renderWithUserTrack();

      await userEvent.click(screen.getByRole('button', { name: 'Actions for My song' }));
      await userEvent.click(screen.getByRole('menuitem', { name: 'Rename' }));
      await userEvent.clear(screen.getByLabelText('New title for My song'));
      expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();

      await userEvent.keyboard('{Escape}');
      expect(screen.getByRole('link', { name: 'My song' })).toBeInTheDocument();
    });

    it('deletes the track and its choreography after confirming', async () => {
      const { dependencies, track } = await renderWithUserTrack();
      await dependencies.choreographyRepository.saveChoreography(
        Choreography.empty(track.id).addStep({ at: seconds(4) }),
      );

      await userEvent.click(screen.getByRole('button', { name: 'Actions for My song' }));
      await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
      expect(screen.getByText('Delete “My song” and all its steps?')).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

      await vi.waitFor(() =>
        expect(screen.queryByRole('link', { name: 'My song' })).not.toBeInTheDocument(),
      );
      expect(await dependencies.trackRepository.findTrack(track.id)).toBeUndefined();
      expect((await dependencies.choreographyRepository.getChoreography(track.id)).steps).toEqual(
        [],
      );
    });

    it('keeps the track when deleting is cancelled', async () => {
      await renderWithUserTrack();

      await userEvent.click(screen.getByRole('button', { name: 'Actions for My song' }));
      await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

      expect(screen.queryByText(/Delete “My song”/)).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'My song' })).toBeInTheDocument();
    });
  });
});
