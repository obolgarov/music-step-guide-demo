import { describe, expect, it } from 'vitest';
import { Choreography } from '@/domain/choreography';
import { ChoreographyRepository } from '@/features/choreography';
import { InMemoryKeyValueStore } from '@/infrastructure/storage';
import { TrackRepository } from '../../data/TrackRepository';
import { deleteTrack } from '../deleteTrack';

const builtInTrack = {
  id: 'built-in',
  title: 'Built-in song',
  source: { kind: 'youtube' as const, videoId: 'abc' },
  origin: 'built-in' as const,
};

function createRepositories() {
  const store = new InMemoryKeyValueStore();
  return {
    trackRepository: new TrackRepository(store, [builtInTrack]),
    choreographyRepository: new ChoreographyRepository(store, []),
  };
}

describe('deleteTrack', () => {
  it('deletes an added track and its choreography', async () => {
    const repositories = createRepositories();
    const track = await repositories.trackRepository.addTrack({
      title: 'My song',
      source: { kind: 'youtube', videoId: 'xyz' },
    });
    await repositories.choreographyRepository.saveChoreography(
      Choreography.empty(track.id).addStep({ at: 4 }),
    );

    await deleteTrack(repositories, track.id);

    expect(await repositories.trackRepository.findTrack(track.id)).toBeUndefined();
    expect((await repositories.choreographyRepository.getChoreography(track.id)).steps).toEqual([]);
  });

  it('refuses to delete a built-in track', async () => {
    const repositories = createRepositories();

    await expect(deleteTrack(repositories, builtInTrack.id)).rejects.toThrow(
      "Built-in tracks can't be deleted",
    );
    expect(await repositories.trackRepository.findTrack(builtInTrack.id)).toBeDefined();
  });
});
