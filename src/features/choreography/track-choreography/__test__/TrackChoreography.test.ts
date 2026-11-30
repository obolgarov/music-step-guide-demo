import { beforeEach, describe, expect, it } from 'vitest';
import { Choreography } from '@/domain/choreography';
import { InMemoryKeyValueStore } from '@/infrastructure/storage';
import { ChoreographyRepository } from '../../data/ChoreographyRepository';
import { TrackChoreography } from '../TrackChoreography.svelte';

const defaultChoreography = Choreography.empty('built-in')
  .addStep({ at: 2, danceStepId: 'basic' })
  .addStep({ at: 6, danceStepId: 'turn' });

describe('TrackChoreography', () => {
  let store: InMemoryKeyValueStore;
  let repository: ChoreographyRepository;

  beforeEach(() => {
    store = new InMemoryKeyValueStore();
    repository = new ChoreographyRepository(store, [defaultChoreography.toData()]);
  });

  async function saved(trackId: string) {
    return new ChoreographyRepository(store, [defaultChoreography.toData()]).getChoreography(
      trackId,
    );
  }

  it('loads a built-in track: has a default, no changes yet', async () => {
    const trackChoreography = await TrackChoreography.load(repository, 'built-in');

    expect(trackChoreography.choreography.steps).toHaveLength(2);
    expect(trackChoreography.hasDefault).toBe(true);
    expect(trackChoreography.hasOverride).toBe(false);
  });

  it('adds, edits, moves and deletes steps, saving each change', async () => {
    const trackChoreography = await TrackChoreography.load(repository, 'user-track');

    await trackChoreography.addStep({ at: 4, danceStepId: 'spin', note: 'left' });
    const added = trackChoreography.choreography.steps[0]!;
    expect((await saved('user-track')).steps).toHaveLength(1);

    await trackChoreography.editStep(added.id, { danceStepId: undefined, note: '' });
    expect(trackChoreography.choreography.steps[0]).toEqual({ id: added.id, at: 4 });

    await trackChoreography.moveStep(added.id, 9.5);
    expect((await saved('user-track')).steps[0]?.at).toBe(9.5);

    await trackChoreography.deleteStep(added.id);
    expect((await saved('user-track')).steps).toEqual([]);
  });

  it('marks a built-in track as changed after an edit, and resets it to the default', async () => {
    const trackChoreography = await TrackChoreography.load(repository, 'built-in');

    await trackChoreography.addStep({ at: 10 });
    expect(trackChoreography.hasOverride).toBe(true);
    expect((await saved('built-in')).steps).toHaveLength(3);

    await trackChoreography.resetToDefault();
    expect(trackChoreography.hasOverride).toBe(false);
    expect(trackChoreography.choreography.toData()).toEqual(defaultChoreography.toData());
    expect((await saved('built-in')).steps).toHaveLength(2);
  });

  it('adds, edits and deletes song sections, refusing overlaps', async () => {
    const trackChoreography = await TrackChoreography.load(repository, 'user-track');

    expect(
      await trackChoreography.addSongSection({ name: 'Intro', start: 0, end: 10 }),
    ).toBeUndefined();
    const intro = trackChoreography.choreography.songSections[0]!;
    expect(await trackChoreography.editSongSection(intro.id, { name: 'Opening' })).toBeUndefined();
    expect((await saved('user-track')).songSections[0]?.name).toBe('Opening');

    const problem = await trackChoreography.addSongSection({ name: 'Verse', start: 5, end: 20 });
    expect(problem).toMatch(/overlap/);
    expect(trackChoreography.choreography.songSections).toHaveLength(1);

    expect(await trackChoreography.deleteSongSection(intro.id)).toBeUndefined();
    expect((await saved('user-track')).songSections).toEqual([]);
  });

  it("never marks a user track's changes as an override", async () => {
    const trackChoreography = await TrackChoreography.load(repository, 'user-track');
    await trackChoreography.addStep({ at: 1 });
    expect(trackChoreography.hasOverride).toBe(false);
  });

  it('keeps the current choreography and reports a problem when a change is not allowed', async () => {
    const trackChoreography = await TrackChoreography.load(repository, 'built-in');

    const problem = await trackChoreography.addStep({ at: -5 });

    expect(problem).toMatch(/0 or more/);
    expect(trackChoreography.choreography.steps).toHaveLength(2);
  });
});
