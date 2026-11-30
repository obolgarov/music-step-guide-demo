import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Track, TrackId } from '@/domain/media';
import { InMemoryKeyValueStore } from '@/infrastructure/storage';
import { TrackRepository } from '../TrackRepository';

const builtInTrack: Track = {
  id: 'built-in-track' as TrackId,
  title: 'Built-in song',
  source: { kind: 'youtube', videoId: 'abc' },
  origin: 'built-in',
};

const newTrack = { title: '  My song ', source: { kind: 'youtube' as const, videoId: 'xyz' } };

describe('TrackRepository', () => {
  let store: InMemoryKeyValueStore;
  let repository: TrackRepository;

  beforeEach(() => {
    store = new InMemoryKeyValueStore();
    repository = new TrackRepository(store, [builtInTrack]);
  });

  it('starts with the built-in tracks already in the list', async () => {
    expect(await repository.listTracks()).toEqual([builtInTrack]);
  });

  it('adds a track after the built-in tracks, with a tidied title', async () => {
    const added = await repository.addTrack(newTrack);

    expect(added).toMatchObject({ title: 'My song', origin: 'user' });
    expect(await repository.listTracks()).toEqual([builtInTrack, added]);
  });

  it('keeps added tracks in storage across repository instances', async () => {
    const added = await repository.addTrack(newTrack);

    const reloaded = new TrackRepository(store, [builtInTrack]);

    expect(await reloaded.findTrack(added.id)).toEqual(added);
  });

  it('finds tracks by id', async () => {
    expect(await repository.findTrack(builtInTrack.id)).toEqual(builtInTrack);
    expect(await repository.findTrack('missing' as TrackId)).toBeUndefined();
  });

  it('renames an added track', async () => {
    const added = await repository.addTrack(newTrack);

    await repository.renameTrack(added.id, 'Renamed');

    expect((await repository.findTrack(added.id))?.title).toBe('Renamed');
  });

  it('renames a built-in track, keeping the new title in storage', async () => {
    await repository.renameTrack(builtInTrack.id, '  My favourite ');

    const reloaded = new TrackRepository(store, [builtInTrack]);
    expect(await reloaded.findTrack(builtInTrack.id)).toEqual({
      ...builtInTrack,
      title: 'My favourite',
    });
  });

  it('deletes an added track', async () => {
    const added = await repository.addTrack(newTrack);

    await repository.deleteTrack(added.id);

    expect(await repository.findTrack(added.id)).toBeUndefined();
  });

  it('refuses to delete a built-in track', async () => {
    await expect(repository.deleteTrack(builtInTrack.id)).rejects.toThrow(
      "Built-in tracks can't be deleted",
    );
    expect(await repository.findTrack(builtInTrack.id)).toBeDefined();
  });

  it('refuses to change a track that does not exist', async () => {
    await expect(repository.renameTrack('missing' as TrackId, 'X')).rejects.toThrow();
    await expect(repository.deleteTrack('missing' as TrackId)).rejects.toThrow();
  });

  it('requires a title', async () => {
    await expect(repository.addTrack({ ...newTrack, title: '  ' })).rejects.toThrow(
      'A track needs a title',
    );
    await expect(repository.renameTrack(builtInTrack.id, ' ')).rejects.toThrow(
      'A track needs a title',
    );
  });

  it('skips broken stored data but keeps the valid parts', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await store.write('userTracks', [
      { id: 'good', title: 'Good', source: { kind: 'youtube', videoId: 'a' } },
      { id: 'bad', title: 'No source' },
    ]);
    await store.write('builtInTrackTitles', { [builtInTrack.id]: 42 });

    const tracks = await repository.listTracks();

    expect(tracks.map((track) => [track.id, track.title])).toEqual([
      ['built-in-track', 'Built-in song'],
      ['good', 'Good'],
    ]);
  });
});
