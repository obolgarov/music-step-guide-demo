import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Choreography } from '@/domain/choreography';
import { InMemoryKeyValueStore } from '@/infrastructure/storage';
import { ChoreographyRepository } from '../ChoreographyRepository';

const builtInTrackId = 'built-in-track';
const userTrackId = 'user-track';

const defaultChoreography = Choreography.empty(builtInTrackId).addStep({ at: 4 });

describe('ChoreographyRepository', () => {
  let store: InMemoryKeyValueStore;
  let repository: ChoreographyRepository;

  beforeEach(() => {
    store = new InMemoryKeyValueStore();
    repository = new ChoreographyRepository(store, [defaultChoreography.toData()]);
  });

  it('returns the default choreography for a built-in track', async () => {
    const choreography = await repository.getChoreography(builtInTrackId);
    expect(choreography.toData()).toEqual(defaultChoreography.toData());
  });

  it('returns an empty choreography for a track without default or saved data', async () => {
    const choreography = await repository.getChoreography(userTrackId);
    expect(choreography.trackId).toBe(userTrackId);
    expect(choreography.steps).toEqual([]);
  });

  it('saves and loads a user track choreography', async () => {
    const edited = Choreography.empty(userTrackId).addStep({ at: 2 });
    await repository.saveChoreography(edited);

    const loaded = await new ChoreographyRepository(store, []).getChoreography(userTrackId);

    expect(loaded.toData()).toEqual(edited.toData());
  });

  it('saves edits of a built-in track as an override, and resets back to the default', async () => {
    const edited = defaultChoreography.addStep({ at: 8 });
    expect(await repository.hasOverride(builtInTrackId)).toBe(false);

    await repository.saveChoreography(edited);
    expect(await repository.hasOverride(builtInTrackId)).toBe(true);
    expect((await repository.getChoreography(builtInTrackId)).steps).toHaveLength(2);

    await repository.resetToDefault(builtInTrackId);
    expect(await repository.hasOverride(builtInTrackId)).toBe(false);
    expect((await repository.getChoreography(builtInTrackId)).steps).toHaveLength(1);
  });

  it('knows which tracks have a default choreography', () => {
    expect(repository.hasDefault(builtInTrackId)).toBe(true);
    expect(repository.hasDefault(userTrackId)).toBe(false);
  });

  it('never reports an override for a user track', async () => {
    await repository.saveChoreography(Choreography.empty(userTrackId));
    expect(await repository.hasOverride(userTrackId)).toBe(false);
  });

  it('deletes a saved choreography', async () => {
    await repository.saveChoreography(Choreography.empty(userTrackId).addStep({ at: 2 }));

    await repository.deleteChoreography(userTrackId);

    expect((await repository.getChoreography(userTrackId)).steps).toEqual([]);
  });

  it('refuses to reset a track that has no default', async () => {
    await expect(repository.resetToDefault(userTrackId)).rejects.toThrow();
  });

  it('falls back to the default when the saved data is broken', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await store.write(`choreography.${builtInTrackId}`, { steps: 'not a list' });

    const choreography = await repository.getChoreography(builtInTrackId);

    expect(choreography.toData()).toEqual(defaultChoreography.toData());
  });
});
