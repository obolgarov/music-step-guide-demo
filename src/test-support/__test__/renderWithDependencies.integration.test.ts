import { screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { loadBuiltInData } from '@/infrastructure/built-in';
import { createTestDependencies, renderWithDependencies } from '../renderWithDependencies';
import TrackCount from './TrackCount.svelte';

describe('renderWithDependencies', () => {
  it('gives components real repositories with the built-in data', async () => {
    const dependencies = await createTestDependencies();

    renderWithDependencies(TrackCount, { label: 'Tracks' }, dependencies);

    const builtInTrackCount = loadBuiltInData().tracks.length;
    expect(await screen.findByText(`Tracks: ${builtInTrackCount}`)).toBeInTheDocument();
  });

  it('uses fresh in-memory storage, so data added in a test is visible to components', async () => {
    const dependencies = await createTestDependencies();
    await dependencies.trackRepository.addUserTrack({
      title: 'My song',
      source: { kind: 'youtube', videoId: 'abc' },
    });

    renderWithDependencies(TrackCount, { label: 'Tracks' }, dependencies);

    const builtInTrackCount = loadBuiltInData().tracks.length;
    expect(await screen.findByText(`Tracks: ${builtInTrackCount + 1}`)).toBeInTheDocument();
  });

  it('can replace the built-in data', async () => {
    const dependencies = await createTestDependencies({
      builtInData: { tracks: [], danceSteps: [], defaultChoreographies: [] },
    });

    renderWithDependencies(TrackCount, { label: 'Tracks' }, dependencies);

    expect(await screen.findByText('Tracks: 0')).toBeInTheDocument();
  });

  it('reports in-memory storage as not persistent', async () => {
    expect((await createTestDependencies()).isStoragePersistent).toBe(false);
  });
});
