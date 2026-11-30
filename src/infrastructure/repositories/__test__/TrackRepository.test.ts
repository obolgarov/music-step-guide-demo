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

describe('TrackRepository', () => {
  let store: InMemoryKeyValueStore;
  let repository: TrackRepository;

  beforeEach(() => {
    store = new InMemoryKeyValueStore();
    repository = new TrackRepository(store, [builtInTrack]);
  });

  it('lists the built-in tracks when the user has added none', async () => {
    expect(await repository.listTracks()).toEqual([builtInTrack]);
  });

  it('adds a user track, listed after the built-in tracks', async () => {
    const added = await repository.addUserTrack({
      title: '  My song ',
      source: { kind: 'youtube', videoId: 'xyz' },
    });

    expect(added).toMatchObject({ title: 'My song', origin: 'user' });
    expect(await repository.listTracks()).toEqual([builtInTrack, added]);
  });

  it('keeps user tracks in storage across repository instances', async () => {
    const added = await repository.addUserTrack({
      title: 'My song',
      source: { kind: 'youtube', videoId: 'xyz' },
    });

    const reloaded = new TrackRepository(store, [builtInTrack]);

    expect(await reloaded.findTrack(added.id)).toEqual(added);
  });

  it('finds built-in and user tracks by id', async () => {
    expect(await repository.findTrack(builtInTrack.id)).toEqual(builtInTrack);
    expect(await repository.findTrack('missing' as TrackId)).toBeUndefined();
  });

  it('renames and removes user tracks', async () => {
    const added = await repository.addUserTrack({
      title: 'My song',
      source: { kind: 'youtube', videoId: 'xyz' },
    });

    await repository.renameUserTrack(added.id, 'Renamed');
    expect((await repository.findTrack(added.id))?.title).toBe('Renamed');

    await repository.removeUserTrack(added.id);
    expect(await repository.findTrack(added.id)).toBeUndefined();
  });

  it('refuses to change built-in tracks', async () => {
    await expect(repository.renameUserTrack(builtInTrack.id, 'New')).rejects.toThrow();
    await expect(repository.removeUserTrack(builtInTrack.id)).rejects.toThrow();
  });

  it('requires a title', async () => {
    await expect(
      repository.addUserTrack({ title: '  ', source: { kind: 'youtube', videoId: 'x' } }),
    ).rejects.toThrow('A track needs a title');
  });

  it('skips broken stored tracks but keeps the valid ones', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await store.write('userTracks', [
      { id: 'good', title: 'Good', source: { kind: 'youtube', videoId: 'a' } },
      { id: 'bad', title: 'No source' },
    ]);

    const tracks = await repository.listTracks();

    expect(tracks.map((track) => track.id)).toEqual(['built-in-track', 'good']);
  });
});
